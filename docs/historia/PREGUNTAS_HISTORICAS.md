# Preguntas históricas — RASANTE

Dudas para consultar con un historiador. **Nada de esto frena el desarrollo**: el juego ya
tiene un dato provisorio cargado en cada caso. Todo el texto vive en el objeto `STRINGS` de
[src/game.js](src/game.js), así que corregir cualquiera de estos puntos es editar un string,
no tocar código.

Formato: qué dice el juego hoy → qué habría que confirmar.

---

## Cifras de bajas

Las que están cargadas hoy en los epílogos:

| Buque | Fecha en el juego | Bajas en el juego | Estado |
|---|---|---|---|
| HMS Sheffield | 4 mayo 1982 | 20 | Chequeado, coincide entre fuentes |
| HMS Ardent | 21 mayo 1982 | 22 | Chequeado |
| HMS Antelope | 23 mayo 1982 | 2 | **Ver nota abajo** |
| HMS Coventry | 25 mayo 1982 | 19 | Chequeado |
| Atlantic Conveyor | 25 mayo 1982 | 12 | Chequeado |
| RFA Sir Galahad | 8 junio 1982 | 48 | **Ver nota abajo** |

### HMS Antelope — 2 bajas
Circula mucho el dato de "22 muertos", que parece ser una copia del número del Ardent.
Lo que encontré: murieron dos personas, el artificiero **James Prescott** (al estallar la
bomba que intentaba desactivar) y el camarero **Mark Stephens** (en el ataque inicial).
→ **Confirmar el número y los dos nombres.**

### RFA Sir Galahad — 48 bajas
El ataque de Bahía Agradable / Fitzroy alcanzó al Sir Galahad **y** al Sir Tristram, con un
total combinado de 56 muertos. El juego atribuye 48 al Sir Galahad solo.
→ **Confirmar el reparto entre los dos buques.**

---

## Atribución de los ataques

El juego te pone en la cabina, así que implícitamente te atribuye cada hundimiento. Habría
que confirmar arma y unidad en cada caso:

- **Sheffield** — el juego dice "un Super Étendard de la Armada Argentina" con Exocet.
  ¿Fue uno o la pareja de aviones? ¿Qué escuadrilla?
- **Coventry** — el juego dice "A-4 Skyhawk de la Fuerza Aérea Argentina".
  ¿Grupo 5 de Caza? ¿Cuántos aviones en la formación?
- **Ardent** — el juego solo dice "oleadas sucesivas" sin atribuir unidad, porque intervinieron
  varias. ¿Vale la pena nombrarlas, o conviene dejarlo genérico?
- **Antelope** — no atribuido en el texto. ¿Qué unidad puso las dos bombas?
- **Atlantic Conveyor** — Exocet desde Super Étendard. ¿Fue impacto directo o el misil se
  desvió desde otro blanco? Hay versiones distintas.
- **Sir Galahad** — el juego dice "Skyhawks argentinos". ¿Fuerza Aérea o Armada?

## Fechas

- **Antelope**: el juego usa el 23 de mayo (día del impacto). La explosión y el hundimiento
  fueron el 24. ¿Qué fecha conviene mostrar como la de la misión?
- **Sheffield**: impacto el 4 de mayo, hundimiento el 10. El juego menciona las dos.

## Otros puntos a revisar

- **"Callejón de las Bombas"** (Bomb Alley) — el juego lo usa en el briefing del Antelope y ya
  aparecía en los datos curiosos. ¿Lo acuñaron los propios británicos? ¿Desde cuándo?
- **Capitán Ian North** del Atlantic Conveyor — está nombrado en el epílogo. Confirmar que
  murió en el ataque y no después.
- **Sir Galahad como cementerio de guerra** — el juego dice que el casco fue hundido mar
  afuera y declarado cementerio de guerra. Confirmar fecha y términos.
- **Tono general**: los epílogos cuentan bajas británicas desde una cabina argentina. Vale
  revisar con alguien si el registro es el adecuado para un homenaje a los veteranos.

---

## Pendiente de contenido (no histórico)

- Las misiones de campaña usan todas la misma configuración de mapa (`CAMPAIGN_CFG`).
  Faltaría clima/terreno propio por misión: San Carlos es un estrecho, no mar abierto.
- Solo las dos primeras misiones tienen guion largo (`storyIntro`, `storyL1`). Las otras
  cuatro entran por el briefing corto. Faltan los guiones de esas cuatro.


---

## Ayudas de terceros países a cada bando

Están cargadas en el ROADMAP (#20 y #21) con su posible expresión jugable. **Hay que
verificarlas con un historiador antes de que salgan del código**, por dos motivos distintos:

1. **Precisión.** Cifras y alcance concretos: ¿fueron 10 los Mirage 5 peruanos? ¿qué entregó
   exactamente Libia y cuándo? ¿qué material soviético llegó y por qué vía?
2. **Peso de la afirmación.** Varias no son datos neutros — son acusaciones que todavía se
   discuten y que involucran a países vecinos y aliados actuales:
   - el rol de **Chile** (radares británicos en territorio chileno, apoyo al SAS, escuchas que
     avisaban los despegues desde el continente)
   - que pilotos **franceses** entrenaran a los británicos para evadir aviones franceses
     vendidos a la Argentina
   - la ayuda **secreta** de Libia
   - el alcance real de la inteligencia satelital de EE.UU. y de la URSS

Para el juego alcanza con que sean **verosímiles y jugables**; para la página de Steam y
cualquier texto que se lea como afirmación histórica, conviene tener la fuente al lado o bajar
el tono a "se atribuye / se ha señalado". No frena el desarrollo: la mecánica se puede construir
igual y el texto se ajusta después.

---

## Equipo de vuelo — el traje de inmersión / anti-exposición

*Agregado durante la revisión de época de las hojas de personaje
([PROMPTS_HOJAS_PERSONAJE.md](PROMPTS_HOJAS_PERSONAJE.md), v2).*

**Qué dice el juego hoy:** nada. No se menciona ni se dibuja.

**Qué habría que confirmar:** los pilotos de A-4B del Grupo 5 de Caza que volaban desde el
continente sobre el Atlántico Sur en pleno invierno, ¿tenían traje de inmersión / anti-exposición
para el caso de eyección sobre agua? ¿Lo usaban? ¿Se los dieron y no entraban en la cabina del A-4,
o directamente no había?

**Por qué importa, y no es un detalle de vestuario:** si la respuesta es que volaban sin protección
contra el agua fría, eso es **material de guion, no de dibujo**. Encaja exacto con la tesis del
juego —la culpa es de los de arriba, nunca de los que pelearon— y es de las cosas que se cuentan
sin subrayar: un objeto que no está. Podría ser una línea del Turco, o un cuadro mudo.

**Estado:** busqué y **no lo pude confirmar con fuente**. Deliberadamente **no lo metí en ningún
prompt de imagen** para no dibujar algo falso y después tener que rehacer las hojas. Si se confirma,
primero se decide qué hace en el guion y recién después se agrega a las hojas de los cinco pilotos.

**Dónde preguntar:** el libro de Rosana Guber *«Experiencia de Halcón: ni héroes ni kamikazes,
pilotos de A-4B»* es antropología sobre estos pilotos concretos y es el lugar más probable donde
esté contestado. Asociación de Pilotos de Caza también.

---

## Ovejas carneadas por conscriptos (M1, M5 — 🟨 3.4)

El guion ahora muestra: el Colorado le da a Mateo un **cuero de oveja** carneada (M1) y en
M5 los pibes carnean una oveja a escondidas y **parten los huesos con piedras para comer
el caracú**. Confirmar: cuán extendido fue el carneo de ovejas kelpers por tropa argentina,
cómo se castigaba (encaja con los estaqueamientos ya verificados) y si el detalle del
caracú aparece en testimonios. Es de los detalles más citados por veteranos — casi seguro
sí — pero conviene la fuente al lado.

## El Mundial de España (M13 — resuelto en guion)

Argentina debutó contra Bélgica el **domingo 13 de junio de 1982** (0–1, Camp Nou). El
asado de M13 es la noche del 11 → el guion dice ahora **"pasado mañana debuta Argentina"**
(corregido; antes decía "mañana"). Verificar solo si se agrega más detalle (hora, relato
radial de la época).

---

## ✅ Los Mirage 5P del Perú (M10) — VERIFICADO 2026-08-07

**Confirmado** (dos fuentes, una con entrevista a un piloto que voló la entrega):

- **Diez** Mirage 5P transferidos por la Fuerza Aérea del Perú (FAP) — no Ejército.
- Salieron de **La Joya (Arequipa)**, escala nocturna de reabastecimiento en **Jujuy**,
  aterrizaje final en **TANDIL** (VI Brigada Aérea) — a ~2.000 km de las bases del sur.
- Los volaron **pilotos peruanos** (unos 10 pilotos + 18 técnicos, ~34 personas
  condecoradas después). Uno de ellos, Pedro Seabra Pinedo, entonces teniente de 25 años,
  llevó el **C-604**.
- **Las escarapelas argentinas estaban pintadas ANTES de despegar del Perú.**
- Los pilotos **volvieron a su país el mismo día** en un **Hércules C-130 con librea de
  Aeroperú**, que viajaba como vuelo comercial "desviado por problemas técnicos".
- **Nunca entraron en combate.** Motivo citado: sus AS-30 rendían menos que los Shafrir
  israelíes de los Dagger. Quedaron en Tandil.
- Marco legal: decreto legislativo secreto n.º 133 y resolución ministerial 2152/AE
  (14/12/1981). **Argentina pagó USD 50 millones** — formalmente fue una **venta**, no un
  regalo, aunque hecha en secreto, a contrarreloj y con riesgo político real.

**Qué queda abierto:**

1. **Discrepancia de fecha.** Una fuente da **5 de junio de 1982** (entrevista al piloto:
   salida de madrugada, escala en Jujuy, Tandil al día siguiente); otra dice "mediados de
   mayo". El guion usa el 5 de junio (más específico y de primera mano). Confirmar.
2. **¿Nombrar pilotos reales?** Están publicados (Seabra Pinedo, Conde Garay, Mengoni
   Vicente, Tueros Mannarelli). El guion NO los nombra — el piloto de M10 es anónimo. Si
   alguna vez se los nombra, pedir permiso o usar solo el hecho, no la persona.
3. **La palabra "regalo".** Como fue una venta, el guion evita esa palabra en diálogo. El
   calor se sostiene con el hecho de las escarapelas pintadas antes de salir, que es real y
   no lo hizo nadie más. Revisar si aparece "regalo" en alguna línea nueva.
4. **La cartela final "Al Perú, el primero"** sigue en pie, pero conviene precisar en qué
   sentido fue el primero (rapidez, cantidad, riesgo asumido) antes de fijarla.

**Fuentes:** [defonline — el apoyo secreto de Perú](https://defonline.com.ar/defensa/los-aviones-tenian-escarapelas-argentinas-el-apoyo-secreto-de-peru-a-argentina-en-la-guerra-de-malvinas/) ·
[Ámbito — historia secreta de los Mirage que mandó Perú](https://www.ambito.com/politica/1982-historia-secreta-los-mirage-que-mando-peru-n3371333)

---

## ✅ Los misiles aire-aire de los Mirage — VERIFICADO 2026-10-09

**Pedido del autor, 9/10:** *"hay que agregar también que los Mirage usaban estos misiles"* (con
una imagen de un **Matra Magic I** junto a un Mirage con escarapela argentina).

**El dato es correcto — y arrastra una corrección que importa más que el dato.**

**Mirage IIIEA** (Grupo 8 de Caza, desplegado a Río Gallegos y Comodoro Rivadavia): sí, **Matra
R.550 Magic I**, infrarrojo de corto alcance. Lo llevaba junto al **Matra R.530** de medio
alcance, que guiaba por **radar semiactivo** — obligaba a iluminar el blanco durante todo el vuelo
del misil, y era inútil en combate cerrado. Un relato de la época describe la configuración
*"Hotel"* del **1 de mayo de 1982** como dos tanques de 1.700 L, dos cañones **DEFA 552 de 30 mm**
y **dos R.550 Magic I**, sin R.530 en esa salida.

**⚠ EL DAGGER NO LLEVABA MAGIC.** Llevaba el **Shafrir 2** israelí (infrarrojo) y los mismos DEFA
de 30 mm, y **no tenía radar** — tampoco contramedidas ni navegación inercial. De las once bajas
en combate del Dagger, nueve fueron por AIM-9L de Sea Harrier.

**Por qué esa corrección importa acá y no es un detalle de enciclopedia.** En el roster del juego
el avión que se llama **"mirage"** es el **5P «Mara», que no combatió**; y el Mirage 5 que sí
peleó es el **Dagger**, que es justamente el que **no** usaba Magic. Colgarle un Magic al Dagger
sería cometer, por la puerta del armamento, exactamente la confusión que `AVIONES_CATALOGO.md`
ya se cuida de no cometer. **El Magic I es del IIIEA, que no está en el roster.**

**Qué queda abierto:**

1. **La carga estándar del IIIEA no está resuelta.** Las fuentes se contradicen: 2×R.550 + 1×R.530;
   2×R.530 + 2×R.550; o solo 2×R.550. Si alguna vez se dibuja o se modela un IIIEA armado, hay que
   elegir una y dejarla anotada.
2. **Cuándo llegaron los Magic.** Tres versiones distintas: entregados con la segunda serie en
   1979, comprados poco antes de la guerra, o recibidos **durante** la guerra. Sin resolver.
3. **⚠ "El único misil aire-aire argentino del conflicto".** Una fuente dice que el Shafrir II que
   disparó el C-433 el 1/5/82 fue el único disparo aire-aire argentino de toda la guerra. Es **una
   sola fuente**, y el dato choca con los relatos de Magic disparados por los IIIEA ese mismo día.
   **No usarlo en el guion sin confirmar** — es del tipo de frase redonda que después no se sostiene.

**Calidad de las fuentes:** las de armamento fino son reseñas de maquetismo y un registro de
accidentes — sirven para orientarse, no para fijar canon. Las de "sin radar / sin contramedidas"
son de análisis militar y periodismo especializado, y esas sí aguantan.

**Fuentes:** [8th Air Brigade (Argentina) — Wikipedia](https://en.wikipedia.org/wiki/8th_Air_Brigade_(Argentina)) ·
[Mirage IIIEA I-015 — Modeling Madness](https://modelingmadness.com/review/mod/fr/calm3e.htm) ·
[Dagger C-433, 1/5/1982 — Aviation Safety Network](https://www.aviation-safety.net/wikibase/94307) ·
[Dagger — Modeling Madness](https://modelingmadness.com/review/mod/fr/caldg.htm) ·
[Superioridade aérea na guerra das Falklands/Malvinas (PDF)](https://velhogeneral.com.br/wp-content/uploads/2019/12/Superioridade-aerea-na-guerra-das-Falklands-Malvinas-v2024.pdf) ·
[The War Zone — la FAA fue a la guerra con chaff hecho con máquina de fideos](https://www.twz.com/air/argentine-air-force-went-to-war-with-chaff-made-by-pasta-machine)

---

## ⚠ La frase del post-créditos — atribución PENDIENTE (3.6)

**Frase:** *"Nunca, nunca, nunca dudes del corazón de un argentino."* La dice la seño
Claribel en la escena post-créditos.

**Qué se sabe:** circula masivamente como línea de **narrador/relator** en videos y edits
del **Mundial 2026**, en el que **Argentina perdió la final con España 1-0 el 19 de julio
de 2026**. Ese contexto es el que la hace usable en este juego: **no es un canto de
campeón, es lo que se dice después de perder** — que es exactamente la tesis del guion.

**Qué NO se pudo confirmar:** no se pudo rastrear a un autor único y nombrado. Puede ser
(a) un latiguillo de un relator identificable, (b) una frase de dominio popular anterior,
o (c) una línea de narración de un video viral sin autor claro.

**Qué hacer antes de publicar:**

1. Rastrear el origen (buscar el relato original completo, no los edits).
2. Si es de un relator identificable: pedir permiso, o **atribuirla en los créditos** —
   igual que se hace con la cita de Diego Iorio, que sí está atribuida.
3. Si no aparece autor: usarla igual, sin atribución, como frase popular. Riesgo bajo.
4. Alternativa de emergencia si hay conflicto: parafrasear conservando la cadencia
   ("Nunca, nunca, nunca dudes del corazón de estos pibes") — pierde el guiño pero
   funciona en la escena.

**Dato de continuidad verificado de paso:** el pibe del post-créditos usa **la 10 de la
TERCERA estrella** — sigue siendo correcto. Argentina no ganó el Mundial 2026.

**Fuentes:** [CNN — España campeón del Mundial 2026, 1-0 a Argentina](https://cnnespanol.cnn.com/2026/07/19/deportes/live-news/espana-argentina-final-mundial-2026-en-vivo-resultado-goles-orix) ·
[Telemundo — la gran final del Mundial 2026](https://www.telemundo.com/noticias/noticias-telemundo/internacional/live-blog/mundial-2026-siga-la-gran-final-argentina-vs-espana-goles-resultados-rcna588225)

---

## ⚠ Tucumanismos del Turco — vigencia 1982 (3.7)

Matías pasó un lote de recomendaciones "de un tucumano". Se chequeó cada una y **no todas
entraron**:

**✅ Entraron (viejas y seguras):**

- **"aca"** — comodín vulgar (≈ "mierda"; también "mezquino"). Ya estaba en la fila del
  Turco en §9. Se amplió a sus construcciones: *no sirve ni aca · en la loma del aca ·
  hasta el aca · una aca esto · sos un aca · te wa se aca*.
- **"chango / changuito"** — pibe. Ojo: los diccionarios actuales dan primero "carrito de
  supermercado"; el sentido NOA de "muchacho" es el viejo y el correcto acá.
- **"mavé"** (permítame ver) y **"giriar"** (escupir) — se agregaron al banco.

**❌ NO entraron — riesgo alto de anacronismo:**

- **"Qué pingo ura"** — es un fragmento de *"Eh ura, qué pingo, mira cajeta"*, frase que
  circula como **meme viral tucumano de los últimos años**. Meterla en 1982 sería el mismo
  error que se está cuidando con "culiao" y "chamigo", pero peor, porque es rastreable a
  una fecha reciente. **Verificar antes de usarla; por defecto, afuera.**
- **"Calma la raja"** — no figura en los diccionarios tucumanos consultados; lee como
  construcción moderna. Mismo criterio.

**⚠ Decisión de registro (no es histórica, es de tono):** *cajeta* y *ura* son vulgares
fuertes — refieren a genitales femeninos. Quedaron en el banco pero **con regla: solo como
interjección de bronca contra un objeto (un tornillo, un motor), nunca dirigidas a una
persona.** El Turco es el corazón tibio del juego; que insulte a una máquina lo hace más
querible, que insulte a alguien lo ensucia.

**Qué verificar con el historiador / con un tucumano mayor:**

1. ¿"Aca" con ese uso ya estaba instalado en los 70/80, o también es reciente?
2. ¿"Mavé" y "giriar" son de la generación de un hombre nacido ~1924?
3. Sirio-libanés en Tucumán: ¿qué marcas de habla propias tendría alguien de esa
   colectividad en los 80, más allá del refranero? *(Hoy el guion solo usa "esto no lo
   levanta ni Alá".)*

**Nota de producción aparte:** la cantidad de puteadas impacta en la clasificación por edad
(ESRB/PEGI) y complica la traducción al inglés. Decidir el techo antes de escribir el resto
de los diálogos, no después.

**Fuentes:** [Contexto Tucumán — diccionario básico de palabras y expresiones tucumanas](https://www.contextotucuman.com/nota/57320/desde-la-a-a-la-z-diccionario-basico-de-palabras-y-expresiones-tucumanas.html) ·
[El Tucumano — "Eh ura qué pingo mira cajeta"](https://www.eltucumano.com/noticia/libre/298783/la-memorable-frase-eh-ura-que-pingo-mira-cajeta-llega-a-california-de-la-mano-de-una-tucumana) ·
[El Tucumano — ura, aca, giriar, mavé](https://www.eltucumano.com/noticia/libre/264759/ura-aca-giriar-mave-los-hilarantes-videos-sobre-el-lenguaje-tucumano)

---

## ⚠ La atribución de la frase que cierra el juego — SIN RESOLVER

La cita que va antes de los créditos —la tesis entera del juego— **está firmada con dos
nombres distintos en dos lugares del proyecto**:

| Dónde | Firma |
|---|---|
| [GUION_3.md](GUION_3.md) §2 y el cierre común | **Diego Iorio** |
| `src/data/strings.js` (`quoteIorioBy`, es y en) | **RICARDO IORIO** |

Uno de los dos está mal, y el error **ya está compilado en el juego**: la pantalla de
victoria muestra la frase con comillas y firma. No es un detalle de guion — es poner
palabras en boca de una persona real, con nombre y apellido, en un producto que se publica.

**Qué hay que verificar, en este orden:**

1. **Quién la dijo realmente.** Nombre completo, y si es veterano de Malvinas, su unidad.
2. **La forma exacta de la frase.** Las dos versiones del proyecto ya difieren entre sí (el
   guion trae una segunda oración —*"Si las naciones dejaran conocer a su gente buena…"*—
   que la pantalla del juego no tiene).
3. **De dónde sale** — entrevista, documental, libro. Hace falta una fuente citable, no un
   posteo.
4. **Si hace falta permiso** de la persona o de su familia para usarla en un juego
   comercial. Si la respuesta es sí y no se consigue, el juego tiene alternativa propia: el
   Turco dice casi lo mismo en M10 (*"Hay gente buena en todos lados, ¿viste? Lo que pasa es
   que no nos dejan conocernos"*), y esa línea es del guion, no de nadie afuera.

**Hasta que se resuelva:** la banda sonora ya evita el problema —la letra de los créditos
usa la versión del Turco y no la cita firmada ([SOUNDTRACK.md](SOUNDTRACK.md), pista 35)—
pero la pantalla de victoria sigue mostrando la firma. **Corregir el nombre o sacar la firma
antes de publicar.**

---

## ARA General Belgrano (cierre de M3 — 3.8)

Entró al guion como **noticia**, no como misión: los pilotos de A-4 no tuvieron ni pudieron
tener nada que ver con el hundimiento. Cae al final de M3, dos días antes del Sheffield
(M4), y recontextualiza el festejo del Gitano que ya estaba escrito.

**Verificar antes de fijar el texto:** hora exacta del ataque; rumbo y distancia respecto
de la zona de exclusión al momento del impacto; cantidad de tripulantes a bordo; horas que
las balsas estuvieron en el agua con temporal; y **cuándo se enteró realmente la tropa en
el continente y en las islas** — el guion asume que la noticia llegó rápido a las bases
aéreas del sur, y eso hay que confirmarlo.

**Cifra usada:** 323 muertos. Es la más citada y es sólida, pero conviene la fuente al lado
porque va en placa.

**Tratamiento:** la narración da hechos sin adjetivar (fuera de la zona, rumbo contrario,
dos torpedos, temporal, 323). La bronca la ponen los personajes. Decisión de autor: el
juego tiene punto de vista argentino declarado, y en el cierre la responsabilidad se
reparte entre la junta y el gobierno británico — pero el respeto por los que pelearon se
mantiene igual para los dos lados.

## ✅ El ARA Narwal (M4 y M5 — 3.9) — VERIFICADO 2026-08-16

**Qué era.** Un buque pesquero de arrastre de **70 metros**, de la Compañía Sudamericana de
Pesca y Exportación. El **21 de abril de 1982** la Armada Argentina le montó sensores
electrónicos y lo destinó al Atlántico Sur a **simular pesca mientras relevaba movimientos
de la flota británica** y transmitía posiciones.

**Quiénes iban a bordo.** Tripulación **civil** —marinos mercantes y pescadores— y **un
solo oficial de la Armada**, el teniente de navío **Juan Carlos González Llanos**. El
capitán era **Asterio Daisaku Wagata**, paraguayo de origen japonés.

**Qué pasó.** El **9 de mayo de 1982** lo atacaron **dos Sea Harriers** con bombas de 500 kg
—bombas originalmente destinadas a la pista de Puerto Argentino—; una impactó directo en el
casco. **Un muerto: Omar Rupp, contramaestre. Doce heridos sobre veinticinco tripulantes.**
Los sobrevivientes fueron capturados y llevados al **HMS Hermes**. **Al cuerpo de Rupp lo
arrojaron al mar al día siguiente.**

**⚠ EL LÍMITE — lo que el guion NO puede afirmar.** Ninguna fuente vincula la inteligencia
del Narwal con **ningún ataque argentino concreto**. Si el guion dijera "gracias al Narwal
hundimos tal cosa", eso sería invención nuestra. Por eso en el guion el Narwal aparece
**solo como origen general de posiciones**, sin ningún resultado atribuido. Mismo criterio
que con la frase de las turbinas: se usa lo documentado y no se completa el resto.

**⚠ Segundo límite — el estatus del blanco.** El Narwal llevaba sensores militares y hacía
inteligencia para la Armada: **era legalmente un blanco militar válido**, aunque su
tripulación fuera civil y no tuviera armas. El guion **no lo presenta como un crimen** ni
lo adjetiva. Da los hechos —pesquero, civiles, sin armas, tres semanas adentro del bloqueo,
9 de mayo, un muerto— y deja que pesen solos, igual que con el Belgrano.

**Dónde entró.**

- **M4 (4 de mayo), tramo de vuelo sin enemigos — la plantación.** El Gitano le pregunta a
  Cóndor de dónde salen las posiciones y Cóndor contesta, sin darle importancia: *"de un
  barco pesquero llamado Narwal"*. Cierra el Puma: *"No son militares, Gitano. Y están más
  adentro que nosotros."* Las posiciones que dicta Cóndor **se marcan en el HUD**: el
  jugador usa la información del Narwal sin saber lo que está usando.
- **M5 (21 de mayo), mismo tramo — el cobro.** Cóndor se queda corto de posiciones, el
  Gitano pregunta por el pesquero, hay silencio de radio, y Cóndor responde: *"Hace doce
  días que no transmite."* **El HUD ya no marca nada.** La pérdida es mecánica, no
  declarada.
- **Cierre común — la placa.** Recién ahí el jugador se entera del final, junto con los 323
  del Belgrano.

**Chequeo de fechas (cierra solo).** Narwal atacado el **9 de mayo**; M4 es el **4 de mayo**
y M5 el **21 de mayo**. Del 9 al 21 hay **doce días** — que es exactamente lo que dice
Cóndor. Si alguna vez se mueven las fechas de M4 o M5, **hay que recalcular ese número.**

**Por qué funciona con el sistema que ya existía.** Los A-4 no tenían radar y dependían del
control de tierra; el guion ya usaba "la señal de Cóndor se pierde y el jugador queda
ciego" como amenaza recurrente. El Narwal le pone **cara humana** a esa mecánica una sola
vez, y no se vuelve a tocar.

**A verificar todavía:** nombre completo y grado exacto de Omar Rupp; si el resto de la
tripulación fue repatriada y cuándo; si el número 25 de tripulantes es el definitivo; y si
existe registro público de qué transmitió el Narwal (para asegurarse de que el guion no se
quede corto ni se pase).

**Fuente principal:** [Diario Crónica — la historia del ARA Narwal](https://www.diariocronica.com.ar/)

## ⚠ "POSCOMBUSTIÓN" — el A-4B no tenía. Decisión del autor, 30/9/2026

**Qué cambió:** la mecánica de aceleración, que el jugador leía como **TURBO**, pasa a llamarse
**POSCOMBUSTIÓN** (en inglés, `AFTERBURNER`). Pedido directo del autor.

**El problema histórico, dicho de frente:** *poscombustión* es exactamente el nombre castellano
del **afterburner**, y el **A-4B Skyhawk no tenía uno**. Monta un **Wright J65, turborreactor sin
postquemador** — está documentado en
[AVIONES_CATALOGO.md](AVIONES_CATALOGO.md) y el propio código lo modela así: el comentario de
`src/render/plane.js` dice que el turbo *"no alarga nada: pone la boca MÁS BLANCA"*, justamente
porque no hay postquemador que alargue una llama. Con este cambio, **el castellano pasa a afirmar
un sistema que ese avión no tenía** — antes decía `TURBINA`, que era vago y por eso zafaba.

**Estado: decisión tomada, no duda abierta.** Manda la regla del proyecto: *la prioridad es el
juego, no la historia*. Queda anotado acá para que nadie lo "descubra" dentro de seis meses y lo
revierta creyendo que fue un descuido — **fue elegido**.

**Si alguna vez se quiere honestidad histórica sin perder el nombre**, hay dos salidas que no
piden rediseñar nada: llamarlo **MILITAR** o **MÁXIMA** (así se llama de verdad el máximo empuje
en un motor sin postquemador), o dejar `POSCOMBUSTIÓN` y que algún Fiel lo diga como chiste de
escuadrilla — que es como los pilotos le ponen nombre a las cosas que no tienen nombre. Ninguna
de las dos es necesaria; son la puerta de salida si el tema vuelve.

## La frase de las turbinas (M5) — ⚠ SIN FUENTE

**Texto usado, literal:** *"Si estás en guerra con Argentina y escuchás el ruido de las
turbinas de un avión… no mires al cielo… porque la muerte viene a ras del suelo."*

**Estado:** se buscó y **no tiene origen documentado**. Circula muy difundida en redes,
habitualmente atribuida a un oficial o veterano británico sin nombre, fecha ni unidad. No
aparece en ninguna fuente verificable.

**Cómo entró al guion, para que sea usable igual:** como **transmisión interceptada**, sin
firma, sin nombre y sin fecha, traducida en vivo por el Pichón en la sala de radio después
del Callejón (M5). Nadie la atribuye a nadie, y por eso no afirma nada falso.

**Si alguna vez aparece la fuente:** se puede acreditar y ganaría mucho. **Si se confirma
que es apócrifa:** no hace falta tocar nada — el guion nunca dijo quién la dijo.

**Por qué está en M5 y no antes:** San Carlos, 21 de mayo, es históricamente el momento en
que el miedo británico al vuelo rasante fue mayor. Y dramáticamente es la única vez en todo
el juego en que estos tipos se enteran de que no están perdiendo.

---

## Modo PASADA (docs/sistemas/PROPUESTAS_PASADA.md) — dudas que abre el diseño

El modo del clímax se apoya en varios hechos que están bien establecidos en general pero
cuyos NÚMEROS van a terminar en mecánica o en placa, así que conviene confirmarlos:

- **Armado de espoletas.** El juego va a decir "soltada por debajo de X metros, la bomba
  llega dormida". ¿Cuál era la altura/tiempo de armado real de las bombas usadas por los
  A-4 (las británicas de 1000 lb y las frenadas tipo Snake Eye)? El hecho general (bombas
  sin armar adentro de buques británicos) es sólido; el número exacto no lo tengo.
- **El rebote del Broadsword (25/5).** Dato cargado: una bomba rebotó en el mar y entró
  por la cubierta de vuelo destrozando el helicóptero, sin explotar. Es la base histórica
  de la mecánica "el sapito" y el Broadsword es boss (m13 canon). → Confirmar detalle.
- **Sea Cat.** El diseño lo trata como esquivable de verdad (subsónico, guiado manual,
  efectividad real bajísima). Las cifras de derribos ATRIBUIDOS en 1982 fueron altas y las
  confirmadas después, cercanas a cero. → Confirmar para no exagerar en placa.
- **Velocidad de ingreso del A-4 cargado.** El doc usa "~900 km/h a menos de 15 m". ¿Es
  defendible con tanques y bombas, o conviene bajar el número?
- **Alerta radar en Mirage/Dagger.** De los A-4 estoy seguro que no tenían RWR. ¿Los
  Mirage IIIEA o los Dagger tenían algún detector básico? No afecta a los Fieles, pero
  cierra la pregunta del sistema de avisos.
- **La BBC y las bombas dormidas.** La controversia de mayo del 82 (se difundió
  públicamente que las bombas argentinas no estaban explotando) existe y es citable; si
  alguna placa la usa, confirmar fecha y forma exacta de la difusión.
- **Carga de bombas de los A-4 (Grupos 4 y 5).** El modo usa una ristra de 2 bombas por
  pasada (3 como mejora futura), soltadas en salva sobre la línea de vuelo. Lo cargado:
  llevaban 1 bomba de 1000 lb o hasta 3 de 500, y la suelta era en sucesión — por eso hubo
  buques con varios impactos de una sola pasada. → Confirmar el loadout típico por Grupo
  (¿1×1000 en el perfil largo con tanques? ¿3×500 cuándo?) y que "misiles antibuque en
  A-4" es correctamente NUNCA (el Exocet era del Super Étendard).
- **Bombas que rebotaron POR ENCIMA de la cubierta.** El modo lo usa como fallo visible
  del sapito (suelta larga). Hay relatos de rebotes que pasaron de largo; confirmar al
  menos un caso citable.

---

## ❌ La moneda de la escuadrilla (challenge coin) — DESCARTADA, con motivo

**La idea:** la tradición de la *challenge coin* — alguien saca la moneda y golpea la mesa
en el bar, todos tienen que mostrar la suya, el que no la tiene paga la ronda de todos, y
si todos la tienen paga el que desafió. La moneda representa a la gente con la que volás.

**Por qué no entra al guion:**

1. **Es una tradición estadounidense.** El ritual del "coin check" se rastrea a la era de
   Vietnam en las fuerzas armadas de EE.UU. — evolucionó de los *bullet clubs*, donde se
   llevaba una bala personalizada en el bolsillo. Su expansión masiva es posterior, sobre
   todo de los años 90 en adelante.
2. **En Argentina no existe.** Un sitio argentino dedicado a catalogar challenge coins dice
   textualmente: *"No se conocen Challenge Coins Argentinas."* Si un coleccionista
   especializado no encuentra ninguna, no es que falte documentación: la tradición no está.
3. **Sería anacronismo y préstamo cultural a la vez.** En una escuadrilla de 1982 leería
   como película bélica norteamericana — lo contrario de lo que construyen el mate, el
   asado y las tonadas.
4. **Y además es redundante.** La función que cumpliría —un objeto que representa a la
   gente con la que volás y lo que sobreviviste— ya la cumplen **las estrellitas del
   Turco**, y mejor: están atadas a la mecánica del regreso y tienen el momento de M7
   ("hay una estrellita que hoy no se pinta; el tarrito queda abierto toda la noche").
   Un segundo objeto con la misma función debilitaría al primero.

**Queda anotado para que no vuelva a proponerse.** Si aparece documentación de que algo
así existía en la Fuerza Aérea Argentina antes de 1982, se reevalúa.

**Fuentes:** [Moviarg — Challenge Coins (sitio argentino)](https://www.moviarg.com/notas/Challenge_Coin.html) ·
[Cristaux — History of Challenge Coins](https://www.cristaux.com/blog/history-of-challenge-coins/)

## ✅ LAS MUJERES EN MALVINAS — VERIFICADO 2026-08-22 · 🟡 decisión narrativa abierta

**Pregunta de Matías: ¿qué tan imposible es que Norma sea enfermera de guerra?**
**Respuesta: no es imposible. Está documentado, y su ausencia es un agujero del juego.**

### Los hechos

**Las enfermeras de la Fuerza Aérea — el destino que le queda a mano al guion.**
**Catorce** enfermeras de la FAA sirvieron en el conflicto, en el **Hospital Militar
Reubicable de Comodoro Rivadavia**: once módulos conectados en L, con quirófano para
cirugías simultáneas, terapia intensiva, laboratorio, rayos, 25 camas, cocina y planta
potabilizadora. **Alicia Mabel Reynoso** tenía **23 años**; venía de la primera camada de
21 mujeres que ingresaron a la FAA en **1980** — es decir, **eran nuevas, y la guerra las
agarró con dos años de instrucción.** Recibían heridos y los evacuaban en avión a
hospitales de distintas provincias. Textual de Reynoso: *"No podíamos decir 'me da miedo,
quiero volver', los militares no cuestionan las órdenes."*

**Las seis instrumentadoras del ARA Almirante Irízar.** El **7 de junio de 1982** pidieron
diez instrumentadoras; de 32 disponibles se ofrecieron 20. A las seis elegidas les avisaron
**con un día de anticipación** y salieron el **8 de junio a las 5 de la mañana**. Eran
**civiles, no militares**, lo que trajo líos administrativos de rango y autoridad a bordo.
El Irízar era un rompehielos convertido en buque hospital: **160 camas, terapia intensiva y
dos quirófanos**. Atendieron **más de 300 heridos entre el 9 y el 14 de junio**, sin
descanso, haciendo además de enfermeras y camilleras. Fueron: **Silvia Barrera (23)**,
**Susana Maza (23)**, **Cecilia Ricchieri (23)**, **Norma Etel Navarro**, **María Marta
Lemme** y **María Angélica Sendes (33)**.

**La única que pisó las islas:** **Liliana Colino**, enfermera del hospital móvil de la FAA
en Comodoro, que hizo vuelos de emergencia a Puerto Argentino.

**Reconocimiento:** hay **16 mujeres reconocidas oficialmente como veteranas de guerra**.

**El maltrato, que es material dramático de primera:** uniformes de hombre que les
quedaban enormes; el jefe de cubierta de la Armada, textual: *"¡No puede ser que nos manden
a estas chiquitas!"*; supersticiones marineras sobre la mujer a bordo.

**Y el silencio, que es LO MISMO que el juego ya denuncia.** Décadas de invisibilidad.
Textual de una de ellas: *"Nosotras, en cambio, éramos anónimas."* Muchas no lo contaron ni
en su propia familia durante años. Reynoso escribió **_Crónicas de un olvido_** y **fue
excluida de un desfile militar en 2019**. Sus compañeros varones fueron reconocidos estando
en actividad; ellas no.

### ⚠ DOS BANDERAS ROJAS

1. **EL NOMBRE.** Una de las seis instrumentadoras se llama **Norma Etel Navarro** y es una
   persona real y viva. **Si nuestra Norma se vuelve enfermera de guerra, no puede ir al
   Irízar**, o hay que cambiarle el nombre: la combinación nombre + rol + buque calca a una
   veterana real. Si va, va con las **catorce de la FAA en Comodoro** — un grupo, sin
   sombra sobre ninguna persona identificable. Lo mismo con **Liliana Colino**: nadie más
   pisó las islas, así que ese lugar **no se puede ocupar** sin escribir sobre ella.
2. **La regla de la casa "nada machista" corta para los dos lados.** El material de estas
   mujeres **no es la ternura**: es que eran pibas de 23 con dos años de instrucción, que
   les dieron ropa de hombre, que les gritaron "chiquitas", y que después las borraron. Si
   entra edulcorado, las traiciona.

### 🟡 La decisión narrativa (ABIERTA — no se tocó el guion)

**El costo:** hoy Norma es "la que espera", y **la casa es lo que estos dos están
defendiendo**. Si la madre también está en guerra, el juego se queda sin casa. Y un tercer
hilo, en una historia que ya intercala aire y tierra, es mucho alcance.

**La versión que consigue la ganancia sin pagar el costo: LA LLAMAN TARDE.** Es
históricamente exacto —a las instrumentadoras las convocaron el 7 de junio, con un día de
aviso, seis días antes del final—. Norma llamada en el último tramo cuesta **dos o tres
escenas, no una campaña**, y el marco oculto queda intacto.

**Y se planta y se cobra con la gramática que el guion ya usa:** en algún cuaderno del
tramo final, **Mateo escribe que llamó a casa y no atendió nadie**. Supone que salió. Nadie
explica nada. El jugador se entera al final de dónde estaba. **El cuchillo: las cartas del
pibe la siguen imaginando en la cocina mientras ella lava sangre de una mesa.** Y en el
Final A —donde Norma es la lectora— la revelación se agranda sola: leyó el optimismo de su
hijo sabiendo exactamente lo que una bomba le hace a un cuerpo.

**Alternativas más baratas, si Norma no se mueve:**
- **Norma enfermera CIVIL en su pueblo**, sin ir a ningún lado. Costo estructural cero, y
  su espera empeora: sabe demasiado de cuerpos.
- **La enfermera es OTRO personaje**, una sola escena, y Norma queda como está.

**Fuentes:** [Infobae — las 6 instrumentadoras del Irízar](https://www.infobae.com/sociedad/2020/04/02/la-sorprendente-historia-de-las-6-instrumentadoras-que-salvaron-cientos-de-vidas-en-malvinas/) ·
[Infobae — el trabajo de las enfermeras de Malvinas](https://www.infobae.com/sociedad/2026/04/02/no-podiamos-decir-me-da-miedo-quiero-volver-los-militares-no-cuestionan-las-ordenes-el-trabajo-de-las-enfermeras-de-malvinas/) ·
[La Nación — Las chicas de la guerra](https://www.lanacion.com.ar/la-nacion-revista/las-chicas-de-la-guerra-fueron-a-malvinas-cumplieron-tareas-heroicas-enfrentaron-prejuicios-y-hoy-nid03042022/) ·
[Infobae — la silenciada historia de las veteranas](https://www.infobae.com/2015/03/31/1719360-la-silenciada-historia-las-veteranas-malvinas/) ·
[ATE — Alicia Reynoso, enfermera de Malvinas contra el olvido](https://ate.org.ar/alicia-reynoso-enfermera-de-malvinas-contra-el-olvido/)

## ✅ LA COLIMBA DE MATEO — VERIFICADO 2026-08-22 · corregido en guion (3.12)

**El bug que encontró Matías:** en P.2 Mateo decía *"Tres meses, pá… y el año que viene estoy
de vuelta"*. No cerraba de dos maneras: si "tres meses" era lo que le faltaba, volvía ese
mismo año, no al siguiente; y **el 2 de abril un conscripto ya tenía que estar en el
cuartel**, no en la cocina de la madre.

### Lo verificado

- El servicio duraba **alrededor de un año**, organizado por **clases** según año de
  nacimiento, con **sorteo por los últimos números del documento**. *"Me salvé por número
  bajo."* Números bajos zafaban; **los del medio iban al Ejército; los más altos a Fuerza
  Aérea o Armada.**
- **Clase 62:** incorporada en **marzo de 1981**, instrucción completa, y **para diciembre
  del 81 la mayoría ya estaba de baja** (bajas escalonadas: noviembre, diciembre, marzo,
  junio). El 2 de abril muchos eran civiles, y a varios los **reconvocaron**.
- **Clase 63: incorporada en MARZO DE 1982.** El 2 de abril llevaban **menos de un mes** —
  apenas el período básico— y estaban en las islas a las pocas semanas.
- **2 de abril de 1982 = VIERNES.** *(Verificado con calendario.)*

### La corrección aplicada

**Mateo tiene 18 en abril del 82 → nació en el 63 → es clase 63, entró en marzo.** Así que
en P.2 **está de franco**: la escena pasa un **viernes a la tarde**, con el bolso todavía en
la puerta, un mes de cuartel encima. El parte de radio y el festejo de Plaza de Mayo fueron
a lo largo del día, así que la tarde funciona perfecto.

**Su línea nueva:** *"Me quedan dos meses de instrucción, pá. Después es puro marchar. Y para
fin de año estoy de vuelta arreglándote el Rastrojero."*

**Y el efecto lateral que se ganó:** la última vez que Mateo estuvo en su casa fue **un
franco cualquiera, y nadie lo supo**.

### 🟥 EL CIERRE REESCRITO — tres grupos, no uno *(decisión de Matías, 22/8)*

Decía *"pibes de dieciocho años con tres meses de instrucción"*: una sola brocha para toda
la tropa, y encima **generosa con la junta**. Ahora la narración separa **tres grupos**, y
los tres son ciertos:

1. **La clase 63** — incorporada en **marzo del 82**, subida a las islas **con menos de seis
   meses de instrucción**. *"Muchos apenas sabían cargar un arma."*
2. **La clase 62** — ya habían dado la baja y **tenían el año completo**; los llamaron de
   vuelta.
3. **Los voluntarios** — hombres más grandes, de otras clases, **sin ninguna obligación de
   ir**, que se ofrecieron igual.

**Por qué esto es mejor que la versión anterior.** La acusación se afila (la junta mandó a
los que menos sabían) **sin borrar a los que sí sabían y fueron igual**. Es exactamente la
regla de la casa: la narración da hechos, los personajes opinan — y la tesis protege a los
que pelearon, de los dos lados. Un cierre que solo dijera "mandaron pibes sin instrucción"
convertía a todos en víctimas pasivas; éste distingue **a quién lo mandaron y quién eligió
ir**.

**⚠ A verificar antes de publicar:** el dato de los **voluntarios de otras clases** está
puesto en términos generales, sin cifras ni nombres. Si se le quiere poner un número, hay
que buscar fuente. Como está —"hubo hombres más grandes… que se ofrecieron igual"— es
seguro.

Mismo criterio aplicado en la sinopsis (§1) y en el cuaderno de M12.

### ✅ APLICADO (3.12) — la ironía del sorteo

**Cómo funcionaba.** Todos los varones de una clase quedaban registrados; un sorteo por
bolillas cruzado con **los últimos tres números del documento** decidía si servías y en qué
fuerza. *"Me salvé por número bajo."* Bajos → afuera · del medio → **Ejército** · los más
altos → **Fuerza Aérea o Armada**.

**En el guion, P.2, dos líneas antes de que suene el teléfono:**

> **MATEO:** Ah, y sabés que por un pelo no me tocaba la tuya. Un poco más arriba el número
> y en vez de al Ejército me mandaban a la Fuerza Aérea.
>
> **ESTEBAN:** *(sin levantar la vista del mate)* Le erraste por poco, entonces.
>
> *(Se ríen los tres.)*

**⚠ SIN CIFRAS EN PANTALLA.** Los cortes exactos variaban año a año, así que el guion dice
"un poco más arriba el número" y nada más — no afirma ningún número concreto.

**Por qué funciona.** Es un chiste de mala suerte de cuatro segundos que **no se vuelve a
mencionar nunca**. Y "se ríen los tres" incluye a Norma, que es la que en el Final A lee el
cuaderno décadas después: los tres se rieron del número que lo mató.

**Fuentes:** [El Marplatense — Clase '62, una categoría signada por Malvinas](https://elmarplatense.com/2017/04/02/clase-62-una-categoria-signada-por-malvinas/) ·
[Servicio militar obligatorio en Argentina — Wikipedia](https://es.wikipedia.org/wiki/Servicio_militar_obligatorio_en_Argentina)

## ✅ CONTRAMEDIDAS — NO TENÍAN NADA, Y LO FABRICARON A MANO (VERIFICADO 2026-08-22)

**La respuesta corta: de fábrica, nada.** Ni bengalas, ni lanzadores de chaff, ni alerta
radar. Capitán **Pablo Carballo**, textual: *"Nuestros aviones no tenían receptor de alerta
radar."* Los A-4, Mirage, Dagger y Canberra **carecían de todo equipo de autodefensa contra
misiles guiados**.

### Lo que hicieron en su lugar — el chaff de la máquina de fideos

**El mayor Fernando Rezoagli**, jefe del escuadrón técnico del **Grupo de Bombardeo 2**, fue
mandado a fabricar chaff desde cero. Su relato, textual:

> *"Removí un rollo de aluminio del depósito… llamé a mi hijo mayor, que tenía 15 años… y le
> dije que trajera tres o cuatro compañeros de clase… y que cada uno trajera unas tijeras."*

**El aluminio salió de los rollos que se usaban para envolver las toberas de escape de los
motores de los Canberra** y disipar calor. Le sacaron a un sistema para armar otro.

Cortar a mano no alcanzaba. **Un suboficial propuso usar una máquina de hacer fideos.**
Consiguieron una industrial de una fábrica de pastas llamada **Napoli**, y *"empezamos a
darle a la manivela 24 horas por día, durante casi una semana."*

### Cómo lo cargaban — esto es lo que sirve para el juego

| Avión | Método |
|---|---|
| **Mirage III y Dagger** | Cartuchos de ~1,5 pulgadas de diámetro, **envueltos en papel higiénico y sujetos con cinta adhesiva, metidos en el FRENO AERODINÁMICO.** Se sueltan cuando el piloto abre el freno en vuelo |
| **Canberra** | Siete lanzadores horizontales en la cola; en cada uno, **un cartucho de arranque de motor ya usado** con una bengala y algo de chaff |
| **C-130 Hércules** | Bolsas atadas con sogas de tres metros, **tiradas a mano por las puertas traseras** |

**Las bengalas también eran caseras:** pólvora que ardía a **500 °C durante 15 segundos** y
flotaba bajo un paracaidita.

### ¿Sirvió?

**Poco, y es honesto decirlo.** Rezoagli: *"Es difícil determinar su efectividad."* De los
Canberras perdidos, dos cayeron por misil sin haber lanzado defensas. **Pero hay un caso
concreto:** el capitán **Eduardo García Puebla** (indicativo RIFLE 3) **esquivó misiles
AIM-9L el 1 de mayo de 1982 soltando bengalas y chaff cada 15 segundos**, y es posible que
eso le haya salvado la vida.

### ⚠ Discrepancia entre fuentes

Una fuente ubica la fábrica en **Paraná, Entre Ríos** (Rezoagli trabajando desde su casa,
cerca de los hangares de la II Brigada Aérea); otra la ubica en **Comodoro Rivadavia**.
**Resolver antes de nombrar el lugar en pantalla.** El resto del relato coincide.

### 🟥 Por qué esto importa para RASANTE

1. **M3 "El invento" deja de ser una licencia y pasa a ser documental.** Improvisar equipo
   era literalmente lo que hacían. El Pichón y el Turco no son un chiste: son el Grupo de
   Bombardeo 2.
2. **El detalle del hijo de 15 años con las tijeras** es la tesis del juego contada por la
   historia real: un padre llama a su hijo adolescente y a los compañeros de escuela a
   cortar aluminio para que vuelvan los padres de otros.
3. **El chaff va en el FRENO AERODINÁMICO** — o sea que soltar la defensa **te frena**. Es
   una mecánica verdadera y cruel, gratis, y encaja con el sistema de LA COLA.
4. **El aluminio salido de las toberas de los Canberra** es la misma canibalización de M10.
5. **La máquina de fideos** puede vivir en el taller del Turco como objeto **sin explicar**,
   y revelarse en una sola línea. Nadie tiene que decir "esto es chaff".

**Estado: IMPLEMENTADO el 8/10/2026 como LAS CHAPITAS** (pedido del autor; ver
[SPEC_CHAPITAS](../sistemas/SPEC_CHAPITAS.md)). Engaña solo a los misiles de radar (Sea Dart, Sea
Wolf), cuesta velocidad (el freno, punto 3) y va activa desde ya; se colgará de las mejoras del
Pichón más adelante.

### Lo que trajo el autor el 8/10 (una charla con un buscador con IA) — ⚠ SIN VERIFICAR

**Coincide con lo verificado** (refuerza, no cambia nada): la tallarinera industrial, el aluminio de
los rollos que envolvían las toberas, el chaff de los Mirage y Dagger en los aerofrenos con papel
higiénico y cinta, y en los Canberra los cartuchos de arranque de motor reusados.

**Datos nuevos, a confirmar antes de ponerlos en pantalla:**
- **La fábrica de pastas sería "Vía Nápoli", de Paraná**, y la máquina estaría en la Sala Histórica
  de la II Brigada Aérea (Paraná). Si se confirma, resuelve la discrepancia Paraná / Comodoro
  Rivadavia a favor de Paraná. La fuente que cita es La Nación (15/4/2024).
- **Tiras de unos 7 cm**, "a la mitad de la longitud de onda del radar" (el principio es correcto
  para el chaff en general; la cifra es de un resumen de La Nación).
- **Contra el Sea Dart** en particular (mismo resumen). Es lo que el juego ya hace: el Sea Dart es el
  misil del radar.
- **Cómo se cargaba el cartucho:** pólvora negra con fulminante eléctrico al fondo, papel higiénico
  compactado como tapón térmico, el aluminio prensado, y una tapa de balsa o cartón con cinta, todo
  apuntando hacia atrás. Es plausible, pero **ninguna fuente citada lo dice así de detallado**: suena
  a reconstrucción del buscador. El juego toma solo la idea general (un cartucho que sale expulsado
  hacia atrás, un soplo de humo, y la nube que abre el viento).

**✅ VERIFICADO CON LA NACIÓN (15/4/2024) y con la foto del autor (8/10):**
- La foto del museo muestra el cartel **"MÁQUINA DE PASTAS DONADA POR LA FÁBRICA 'VÍA NAPOLI'"**; la
  nota dice "Nápoli". Está en la **Sala Histórica de la II Brigada Aérea "Brigadier Ricardo Solá
  Claret"** (Paraná). El chaff se hizo para los Canberra desplegados en **Trelew**: eso resuelve la
  discrepancia Paraná / Comodoro (la máquina es de la II Brigada; el despliegue, Trelew).
- **Rezoagli** (mayor, ingeniero, jefe del Escuadrón Control); la máquina la propuso el suboficial
  mayor **Tomasso**; cortaron a mano sus hijos de 15 y 13 años y sus compañeros.
- **Tiras de 7 cm**, "un cuarto de la longitud de onda" del radar de guiado. El ancho, el del tallarín
  (la nota no da la cifra). La foto del autor: **cintas planas de aluminio, arrugadas** — así están
  horneadas (`tools/blender/modelos_partes.py` `municion_tira`).
- Contra el **Sea Dart** (el del HMS Coventry). Táctica: esperar ~2 s tras el lanzamiento y quebrar
  el rumbo mientras se soltaban chaff y bengalas.
- **Cómo se cargaba (Canberra):** en los cartuchos de arranque de motor, primero una bengala con
  paracaídas, después chaff hasta llenar y una tapa plástica; un cilindro con **siete cartuchos**,
  cada uno con su llave y su luz roja, disparados desde el tablero del navegador.
- Efectividad, en palabras de Rezoagli: *"No volvieron a derribarnos un avión durante muchas
  misiones"*; los dos Canberra derribados no habían soltado chaff ni bengala.

**Y después, en el chat (8/10), sin fuente:**
- **Tubos de 16 cm**, varios por carga; **"un avión suele llevar entre 1 y 4 cargadores (de 30 a 120
  cargas en total); cada carga tenía 30 cartuchos, 30 barritas"**. El juego lo usa así (30 tubos por
  carga, de 1 a 4 cargas por avión como mejora), pero **las cifras no tienen fuente** — **la nota de
  La Nación no las trae** (dice siete cartuchos por cilindro, en el Canberra): confirmar
  antes de nombrarlas en una placa. Ojo que choca con lo verificado para Mirage y Dagger (cartuchos
  de 1,5" en el freno) y para el Canberra (siete lanzadores en la cola): quizás sea de otro avión, o
  de un sistema de fábrica posterior.

**Lo que CONTRADICE lo verificado — no va al juego:**
- **"Chaff… una técnica inventada por los estadounidenses"** (el autor, 8/10, para el guion). No: lo
  desarrollaron casi a la vez los **británicos** ("Window", usado por primera vez sobre Hamburgo en
  julio de 1943) y los **alemanes** ("Düppel"), que no lo usaron antes por miedo a que se lo copiaran.
  **"Chaff" es el nombre estadounidense.** En el juego queda "los estadounidenses le dicen chaff" —
  que es cierto— y el nombre del Pichón, **CHAFITAS** ("son chapitas, pero más finitas"). Si se
  quiere la frase de la invención, que la diga un personaje que se equivoca, no la placa.
- **"Los activaban cuando el detector de radar les avisaba que un misil los buscaba."** El capitán
  Carballo dijo que sus aviones *no tenían receptor de alerta radar*. El juego no te avisa con un
  instrumento que no existía: el aviso es la barra del radar (lo que ve el que te busca) y la radio.
- **"Salvó la vida de numerosos pilotos."** Lo verificado es *"es difícil determinar su
  efectividad"*, con un caso concreto (García Puebla, que además soltaba bengalas contra un misil
  infrarrojo). La placa del cierre no puede afirmar más que eso.

**Fuentes:** [The War Zone — Argentine Air Force Went To War With Chaff Made By Pasta Machine](https://www.twz.com/air/argentine-air-force-went-to-war-with-chaff-made-by-pasta-machine) ·
[Xataka — la máquina de hacer pasta contra los misiles británicos](https://www.xataka.com/magnet/1982-guerra-malvinas-vio-hecho-insolito-argentina-combatio-misiles-britanicos-maquina-hacer-pasta)

## ✅ ARMAMENTO DE LOS A-4 — VERIFICADO 2026-08-22 *(detalle en AVIONES_CATALOGO.md)*

**Verificado:** 2 × Colt Mk 12 de 20 mm con 100 proyectiles cada uno, poco apreciados y
**propensos a trabarse** · bombas **Mk 17 de 1000 lb**, **Mk 82 de 500 lb** (incluida la
**Snakeye** de aletas frenadoras, pensada para lanzar bajo) y **BRP-250 españolas de 250 kg**
· **tres bombas por avión** como configuración típica · tanques externos de 1.400 l ·
**sin radar** · **sin misiles aire-aire**.

**Las espoletas:** volaban tan bajo que no llegaban a armarse. **13 bombas impactaron sin
explotar**; se salvaron el HMS Antelope, el HMS Glasgow y el HMS Plymouth; se perdieron **22
aviones** en el intento. Cita británica **con fuente**: *"con seis espoletas mejores,
habríamos perdido"*. **Candidata para la placa del cierre.**

**⚠ A verificar todavía:**
1. **¿El A-4Q de la Armada llevaba AIM-9B Sidewinder en Malvinas?** Se cree que sí (misiles
   viejos y poco efectivos), pero **no se confirmó**. No afecta a la campaña —los Fieles son
   Fuerza Aérea— pero sí a la ficha del A-4Q en el catálogo.
2. Reparto exacto de pilones en la carga de tres bombas (¿ventral + dos alares?).
3. Si el Grupo 5 usó Snakeye o solo bombas lisas, y desde qué fecha.
4. Fecha exacta del cambio de espoletas después de la filtración de la BBC.

**Fuentes:** [Grupo 5 de Caza (Wikipedia)](https://es.wikipedia.org/wiki/Grupo_5_de_Caza) ·
[aeromáquina — Los A-4 Skyhawks en Malvinas](https://aeromaquina.blogspot.com/2013/04/los-4-skyhawks-en-malvinas-i.html) ·
[The History Herald — Six Better Fuses](https://thehistoryherald.com/articles/british-irish-history/falklands-war/six-better-fuses/) ·
[The Skyhawk Association — Argentine Skyhawks in Malvinas](https://www.skyhawk.org/article/argentine-skyhawks-malvinas)

## 🟨 La escalera de ruido del ataque rasante (TEASER 2) — MECANISMO VERIFICADO, CITA NO

**La pregunta:** ¿es cierto que los británicos describían el ataque como una escalera de
sonido — primero calma, después cañones lejanos, después cañones medios y ametralladoras,
después los propios soldados con fusiles, y recién ahí el impacto?

**✅ El mecanismo es real y está documentado.**
- **No había aviso.** Sin AEW y con el terreno arruinando el radar, los A-4 entraban al
  estrecho de San Carlos **antes de que los misiles pudieran enganchar**. Capitán del **HMS
  Argonaut**, textual: *"we had little warning of attack because of our lack of AEW, and,
  being in a land-locked environment, radar detections were difficult."*
- **Se defendían con los ojos.** El suboficial del director visual pasó a ser *"one of the
  most important men on board"* (mismo relato).
- **Las capas abrían en sucesión.** Detección visual → *"a battery of 17 machine guns blazed
  away"* → Sea Cat → la línea de cañones. Los misiles (Sea Dart, Sea Slug, Sea Wolf) eran
  para blancos de altura y **no servían a ras del agua**. Bofors 40 mm y Oerlikon 20 mm
  montados a las apuradas desde depósito; **GPMG en los alerones del puente, operadas por
  Royal Marines**.
- **Duraba segundos.** El HMS Coventry: tres bombas de 1.000 lb y *"within twenty minutes
  was upside down."*

**❌ La cita no existe.** No se encontró **ningún testimonio británico citado** que narre la
secuencia en ese orden como sensación. Circula como impresión general, no como fuente. → **la
voz en off del TEASER 2 la escribimos nosotros y no se atribuye a nadie**: sin nombre, sin
unidad, sin fecha, sin "basado en el testimonio de". Misma política que la frase de las
turbinas.

**⚠ Corrección técnica que además mejora la escena.** La escalera no es doctrina, es
**geometría** (a medida que el avión se acerca, las armas de menor alcance recién ahí lo
alcanzan). Y en San Carlos hay un segundo mecanismo mejor: **el fondeadero era una fila de
buques**, así que el fuego abría primero en la boca y **el ruido viajaba por la línea hacia
vos**. Consecuencia dura: **el barco del personaje no puede ser el primero de la fila** — al
buque efectivamente atacado no le daba tiempo de nada. La escalera es lo que vivían los que
estaban más adentro.

**Fuentes:** [USNI Proceedings — "Duty in Bomb Alley" (cap. Layman, HMS Argonaut)](https://www.usni.org/magazines/proceedings/1983/august/duty-bomb-alley) ·
[Peter Johnston — The Royal Navy and the Battle of San Carlos](https://peteajohnston.wordpress.com/2013/05/23/the-royal-navy-and-the-battle-of-san-carlos-21-15-may-1982-the-wrong-enemy-in-the-wrong-place/) ·
[Royal British Legion — Surviving the Battle of San Carlos](https://www.britishlegion.org.uk/get-involved/remembrance/stories/falklands-surviving-battle-san-carlos)

## 🟡 PREGUNTA ABIERTA — la colaboración de Chile con el Reino Unido (¿entra o no entra?)

**Decisión de Matías (2026-08-16): NO SE TOCA EL GUION POR AHORA.** Queda anotado como
pregunta abierta, para resolver más adelante. Está investigado y verificado; lo que falta
decidir es **si conviene meterlo**, no si es cierto.

### Lo que está documentado

**La transacción va al revés de como circula.** No es que "Chile le vendió información a
Inglaterra": **el Reino Unido le vendió material bélico a Chile a precio simbólico, y Chile
pagó con inteligencia.**

No es versión argentina ni rumor. Lo reconoció públicamente el **general Fernando Matthei**,
comandante de la Fuerza Aérea de Chile y miembro de la junta de Pinochet, en entrevistas de
los años 2000. **Thatcher agradeció la ayuda chilena en público en 1999**, con Pinochet
detenido en Londres. El enlace británico, el wing commander **Sydney Edwards**, lo contó en
un libro.

- **Operación Fingent.** Radar **Marconi S259** de la reserva móvil de la RAF; sale de
  Brize Norton el **5 de mayo de 1982** en un Boeing 747; se instala en **Balmaceda**,
  apuntado al espacio aéreo de **Comodoro Rivadavia**. Lo operan **cuatro oficiales y siete
  suboficiales de la RAF vestidos de civil**, presentados como un equipo de ventas que venía
  a capacitar chilenos. Lo que levanta el radar va al cuartel de inteligencia de la FACh, y
  de ahí un equipo británico lo retransmite **por satélite a la flota**.
- **Punta Arenas.** Puesto de mando subterráneo; un oficial de enlace chileno pasa
  información en tiempo real a Edwards. **Matthei, textual:** *"una hora antes de que
  llegaran, los ingleses ya estaban informados de su llegada."*
- **El precio.** Radar + seis **Hunter** + tres **Canberra** de reconocimiento + **Vampire**
  + misiles, por una cifra nominal (se reporta **menos de una libra esterlina**). También
  llegó un **C-130 británico pintado con los colores e insignias de la FACh**.
- **La prueba física.** El **Sea King quemado en Agua Fresca**, cerca de Punta Arenas
  (mayo del 82): operación **Plum Duff**, el intento del SAS de llegar a **Río Grande** a
  destruir los Super Étendard y los Exocet. Los comandos se entregaron. Confirma que había
  operaciones británicas montadas desde suelo chileno.

### ⚠ Los dos límites que decidirían cómo entra (si entra)

1. **Fue la dictadura de Pinochet, no "Chile".** Matthei operó con autorización directa de
   Pinochet y **con la orden expresa de NO informar a la Cancillería chilena**. El pueblo
   chileno no supo nada durante veinte años. Esto no es un matiz para suavizar: **es la
   columna vertebral que el juego ya tiene** — *los de arriba, de los dos lados, salieron
   ganando*. Pinochet es un "de arriba" más, igual que la junta y que Thatcher.
   - **Simetría que se regala sola con el Perú:** *Perú es el vecino cuyo **pueblo** movió;
     Chile es el vecino cuya **dictadura** arregló.* El mismo par de manos, arriba y abajo.
     Y el remate del Turco en Tandil —"el que te da una mano es el que también tiene
     frío"— sigue siendo cierto sin tocarle una coma.
2. **⚠ RESTRICCIÓN DURA: la escuadrilla NO PODÍA SABERLO.** Nada de esto era público en
   1982; salió recién con Thatcher (1999) y Matthei (2000s). Si un personaje dice "los
   chilenos nos están vendiendo", se pone conocimiento de 2005 en boca de 1982 — **el mismo
   error de categoría que ya se cometió una vez con la frase de Iorio.**

### La forma propuesta, si algún día entra

- **Sospecha sin confirmación, en boca de la escuadrilla.** Eso sí es históricamente
  honesto: los pilotos notaban que los estaban esperando. Una línea, una sola vez, **sin
  nombrar a Chile** — *"nos están esperando siempre, Puma. Siempre"* — y que nadie pueda
  probar nada. La paranoia sin objeto es más incómoda y más real que la denuncia.
- **El dato, seco, en la placa del cierre**, junto a los 323 del Belgrano y el Narwal: qué
  se transfirió, quién lo autorizó, y que la Cancillería chilena no fue informada. Que el
  jugador lo entienda recién ahí — y que entienda de paso que **el que arregló con Londres
  era el mismo tipo de gobierno que lo mandó a él a la isla.**

### ❌ Lo que NO habría que hacer

Una escena de bronca contra Chile. Rompe la tesis, enfrenta al juego con el vecino con el
que hay una historia larga de vecindad real, y desperdicia el hallazgo: **el enemigo del
juego no es un país, son los de arriba de cualquier país.** Chile bien contado no debilita
eso — lo prueba por tercera vez.

### Sin verificar (no usar hasta confirmar)

Circula que el radar de Balmaceda estuvo fuera de servicio en fechas puntuales y que eso
coincidió con incursiones argentinas exitosas. **No se verificó.** No entra a ningún lado
hasta tener fuente.

**Fuentes:** [Infobae — Operación Fingent](https://www.infobae.com/sociedad/2019/06/27/operacion-fingent-el-radar-que-los-britanicos-vendieron-a-chile-para-espiar-los-movimientos-argentinos-en-la-guerra-de-malvinas/) ·
[El Mostrador — la colaboración de Matthei](https://www.elmostrador.cl/noticias/pais/2014/08/21/asi-fue-la-colaboracion-de-matthei-con-inglaterra-para-la-guerra-de-las-malvinas/) ·
[El Mostrador — ex agente británico](https://www.elmostrador.cl/noticias/pais/2014/07/07/ex-agente-britanico-revela-detalles-de-ayuda-chilena-en-guerra-de-malvinas/) ·
[MercoPress — memorándum para Thatcher](https://en.mercopress.com/2012/04/05/memorandum-for-lady-thatcher-on-chile-s-support-during-falklands-conflict) ·
[La Nación — Operación Plum Duff](https://www.lanacion.com.ar/lifestyle/plum-duff-la-fallida-operacion-de-los-comandos-britanicos-en-tierra-del-fuego-que-buscaba-destruir-nid28052024/) ·
[Zona Militar — los restos del Sea King](https://www.zona-militar.com/2022/05/18/malvinas-40-anos-los-restos-de-un-helicoptero-sea-king-destruido-son-hallados-en-chile/)

## ✅ RESUELTA (3.11) — la regla del "gracias" en el mate

> **Entró al guion el 22/8/2026, y por una puerta mejor que la prevista: el chiste del
> Gitano.** La regla se explica sola en **M2** —el Gitano dice "THANK YOU" en inglés
> *"porque si digo gracias me sacan de la ronda"*— y se cobra en **M13**, cuando le alcanzan
> el mate y él dice **"Gracias"** en castellano, sin levantarse. Nadie se lo hace notar.
> Ver GUION_3.md §9c. **No compite con "tres desayunos" del Turco: se complementan.**
> Lo que sigue es el análisis original.

### El análisis original

Lo que **sí** vale la pena de la idea anterior no es el objeto: es el **mecanismo**. Una
regla que todos conocen, y una consecuencia para el que la rompe. Eso genera escenas solo.

Y hay una versión argentina que no requiere investigación porque cualquiera la sabe:
**decís "gracias" y quedaste afuera de la ronda de mate.** No se avisa, no se negocia,
todos lo entienden.

**Dónde rendiría más: M13, la noche del asado.** El mate ya viene funcionando como
termómetro emocional de toda la campaña (frío en el locker de M7, sin cebar en M11, dejado
por la mitad en M14, y el del Final B). Si en el asado uno de ellos dice "gracias" sin
pensar —distraído, cansado, con la cabeza en mañana— la mesa se queda muda: acaba de decir
que se va de la ronda, la noche antes de la misión de la que puede no volver. Nadie tiene
que explicar nada.

**No está implementado.** Va como propuesta a evaluar, y si entra hay que cuidar que no
compita con la despedida del Turco ("tres desayunos"), que ocupa un lugar parecido.

## ⚠ PREGUNTA ABIERTA — rituales propios de la Fuerza Aérea Argentina en 1982

La pregunta correcta no es si funcionaba una tradición importada, sino **qué rituales
tenían ellos**. Eso no se resuelve googleando: se pregunta.

Para cuando haya contacto con un veterano o con la Asociación de Pilotos de Caza:

1. ¿Había algún objeto o gesto compartido de escuadrilla — algo que se llevaba encima,
   algo que se hacía antes de subir, algo en el bar o en el casino de oficiales?
2. ¿Existía alguna fórmula fija por radio antes de despegar? *(El guion inventa el ritual
   de Cóndor; conviene saber cuánto se parece a lo real.)*
3. ¿Qué se hacía cuando alguien no volvía, esa misma noche? *(El guion inventa la estrellita
   que no se pinta y el tarrito abierto.)*
4. ¿El mate circulaba en la línea de vuelo y en el hangar, o era solo de casino?

Las respuestas valen más que cualquier tradición prestada.


## Los Harrier en la cola (docs/sistemas/PLAN_HARRIERS_PERSECUCION.md)

- **Derribos aire-aire de Sea Harriers.** El diseño asume que NINGÚN Harrier cayó en
  combate aire-aire en 1982 (por eso el default del juego es AHUYENTARLO, no derribarlo,
  y el derribo es hazaña rara). → Confirmar que es cero y citar fuente.
- **Tiempo de estación de la CAP.** El duelo termina solo porque la CAP tenía minutos de
  loiter (los portaaviones lejos). ¿Cuántos minutos reales de estación tenían los Sea
  Harrier sobre el estrecho? El juego usa ~45 s de duelo como compresión.
- **La escapada a ras.** El diseño hace que volar pegado al agua degrade la puntería del
  cazador (clutter, AIM-9L contra fondo de mar). ¿Cuánto protegía de verdad? Hay
  escapadas documentadas de A-4 a ras — juntar 1–2 casos citables.
- **Cañones Aden de 30 mm contra A-4**: ¿hubo derribos a cañón, además de misiles?

**Agregadas al implementar (16/8)** — las abrió el código, no el diseño:

- **¿Cuánto aviso daba de verdad un compañero por radio?** El juego da casi **un segundo**
  entre el grito ("¡QUEBRÁ!") y la ráfaga. No es un número histórico: salió de que la
  ráfaga en sí es inesquivable (de la cola al avión hay centésimas de vuelo), así que
  toda la ventana tuvo que mudarse al aviso. ¿Un "break" cantado por el numeral daba ese
  tiempo, más, o mucho menos?
- **¿Se le podía "romper el ataque" a un Harrier con el cañón de 20 mm?** El juego lo hace
  su desenlace NORMAL (6 impactos → se va humeando) y deja el derribo como hazaña rara.
  El §2 lo declara mentira permitida. ¿Hay algún caso documentado de un A-4 obligando a
  un Sea Harrier a romper el ataque, aunque no lo derribara?
- **Volar de numeral.** El modo PERSECUCIÓN asume que seguir al líder era *la* habilidad:
  su línea esquiva todo y copiarla es leer el terreno con anticipación. ¿Se volaba así de
  pegado en las corridas a ras, o la formación se abría al entrar?

## Poder LA CHANCHA (docs/sistemas/SPEC_PODER_CHANCHA.md) — dudas que abre

- **El apodo.** El juego llama "la Chancha" al KC-130 reabastecedor. ¿Es el apodo real que
  usaban los tripulantes/pilotos en el 82, o es licencia del guion? (El C-130 en la FAA
  tiene apodos de esa familia; confirmar cuál corresponde al tanquero.)
- **Los aviones.** Fueron dos KC-130H del Grupo 1 (matrículas TC-69 y TC-70). → Confirmar
  matrículas y unidad exacta para cualquier placa futura.
- **El episodio que inspira la escena del guion** (epílogo de "LA BOMBA QUE NO DESPERTÓ"):
  un A-4 averiado y perdiendo combustible alimentado en continuo por el KC-130 hasta la
  base. Hay un caso real documentado muy parecido (mayo del 82). → Confirmar fecha,
  piloto y escuadrón para poder citarlo.
- **Parámetros de la cita.** Altura y velocidad típicas del reabastecimiento KC-130 ↔ A-4
  en 1982, y si TODOS los A-4B/C llevaban sonda fija (el juego asume que sí). El poder usa
  valores de juego (perillas), pero si alguna placa histórica los menciona, confirmar.

---

## ⚠ ¿Los A-4 de Malvinas iban camuflados? — CONTRADICCIÓN INTERNA, sin resolver

**Lo que dice cada parte del proyecto hoy:**

| Dónde | Qué dice |
|---|---|
| `tools/bake_planes.html` (`modelA4`) | **camuflado** — *"FAA: camo MARRON + VERDE"*, `#4e5c38` `#59683f` `#7a5c33` sobre panza gris azulada |
| Los sprites que vuelan (`assets/planes/a4-skyhawk/sheet.png`) | **camuflados** (salen de ese modelo) |
| [AVIONES_ESCUADRON.md](AVIONES_ESCUADRON.md), las 5 hojas | ***"Bare silver-grey metal"*** / *"bare unpainted silver-grey aluminium"* |
| Los tokens `{SKYHAWK_*}` del storyboard | ***"bare worn silver-grey metal"*** |

O sea: **el avión que el jugador vuela está camuflado, y las hojas con las que se dibuja todo
el arte de referencia dicen metal desnudo.** Cualquier ilustración nueva sale en desacuerdo con
el juego.

**Lo que hay que verificar** *(hipótesis de trabajo, con confianza alta pero SIN fuente
citable todavía)*:

1. **A-4B y A-4C de la Fuerza Aérea** (Grupos 5 y 4 de Caza) — se cree que llevaban
   **camuflaje disruptivo marrón/verde arriba con panza gris claro azulada**. Si es así, las
   hojas están mal y hay que reescribirlas.
2. **A-4Q de la Armada** (3ª Escuadrilla Aeronaval) — se cree que llevaban el **esquema naval
   gris sobre blanco**, no camuflaje. Eso sí coincide con lo que ya tiene el modelo 3D.
3. ¿Hubo variación entre células o a lo largo de la campaña? ¿Se repintó alguna en el sur?

**Por qué esto no es cosmético — tres cosas del guion dependen de la pintura:**

- 🔴 **El terito de M8.** Todo el reconocimiento padre-hijo depende de que Mateo distinga un
  pájaro pintado a pincel bajo la cabina, a trescientos metros y a velocidad de pasada. Sobre
  metal plateado se lee; **sobre camuflaje verde-marrón se pierde**. Si se adopta el
  camuflaje hay que rediseñar la marca — contorno claro, más tamaño, o llevarla al panel gris
  de la panza — y eso es una decisión de arte que sostiene la escena más importante del juego.
- 🟢 **Las estrellitas ganan.** Blancas sobre camuflaje oscuro contrastan mucho mejor que
  sobre plateado. La cuenta del Turco se vuelve más legible.
- 🟡 **"Los Fieles de Plata".** Con metal plateado el indicativo es literal; con camuflaje deja
  de serlo. No es un problema —un indicativo no describe la pintura— pero se pierde una
  lectura que hoy existe gratis.

### ✅ DECIDIDO (22/8) — camuflaje, y el tero pasa a silueta blanca

**Se adoptó el camuflaje** y se alinearon las cinco hojas, los tokens `{SKYHAWK_*}` y
`{SKYHAWK}`, y los planos del guion y del storyboard donde el avión se ve de verdad. Queda
pendiente **la verificación con fuente citable** de los tres puntos de arriba — el juego ya
volaba camuflado, así que el cambio alinea la documentación con lo que había, no al revés.

**El terito ahora es una SILUETA BLANCA MACIZA**, sin detalle adentro. Es lo único que se lee
a trescientos metros y a velocidad de pasada contra un fondo verde-marrón, y de que se lea
depende M8 entero. Además pasó a ser la **marca de sprite** de Tero, desplazando a la fila de
estrellitas: lo que el jugador reconoce a 20 px es ahora lo mismo que Mateo reconoce desde el
pozo, que es como tendría que haber sido siempre.

**Tres marcas más hubo que rediseñar**, porque estaban pensadas contra metal plateado y sobre
camuflaje desaparecían:

| Piloto | Era | Es |
|---|---|---|
| **Puma** | dos franjas **oscuras** en la deriva | dos franjas **blancas** |
| **Vasco** | "el metal más **oscuro** y gastado" | el camuflaje más **desteñido y calcáreo**, el patrón lavado — lo distingue la saturación, no el valor |
| **Pichón** | un panel de ala en **verde imprimación** | un panel en **gris imprimación** + parches de **metal desnudo** — sobre camuflaje canta más que antes |

**Lo que quedó "plateado" a propósito:** los aviones de **los dibujos de Mateo** (el
avioncito del Sheffield, los dos volando en formación). Un pibe de dieciocho que nunca los vio
de cerca los dibuja plateados, como se dibuja un avión de caza. Ahora que el avión real es
camuflado, ese detalle dejó de ser un error y pasó a decir algo.

> ⚠️ **Deuda que esto deja abierta:** el terito **no existe en el sprite que vuela.** Los
> sprites salen de `modelA4()` en `tools/bake_planes.html`, que no tiene ninguna marca
> personal — los cinco Fieles vuelan el mismo modelo. Hoy el terito solo puede verse en arte
> dibujado a mano (cinemáticas, hojas, el cuadro de M8). Si se quiere de verdad como marca de
> sprite, hay que agregarlo al modelo 3D y re-hornear.



### 🟩 (22/8) La bandera en la deriva — adoptada, pendiente de verificar la forma exacta

**Decisión:** todos los aviones del roster llevan la **bandera argentina en la deriva** —
celeste / blanco / celeste con el sol de mayo—, y es **la única marca que comparten los seis**.
Está en el modelo 3D (`flagTail()` en `tools/bake_planes.html`, presente en los cinco modelos),
en los prompts de preview, en las cinco hojas de escuadrilla y en los tokens `{SKYHAWK_*}`.
Reemplazó una banda naranja de acento que no significaba nada.

**Qué falta confirmar** *(la referencia que lo disparó es una foto de un A-4 de la **Armada**
en esquema actual, no necesariamente el de 1982)*:

1. ¿Los A-4B de la **Fuerza Aérea** llevaban la bandera en la deriva **en 1982**, o esa marca
   es posterior / propia de la Armada?
2. Si la llevaban: ¿en la deriva, en el timón, o en el fuselaje? ¿Con sol de mayo o sin él?
3. ¿Cambió durante la campaña? *(Hay práctica documentada de agregar o tapar marcas de
   identificación en tiempo de guerra.)*

**Nota de implementación:** el **sol de mayo no se modela** en el sprite. A 84 px la deriva se
ve de canto y mide 2 px de ancho: el sol sería un pixel sucio. Va en las ilustraciones y en el
arte dibujado, donde el tamaño lo permite. En el sprite quedan las tres franjas.

## LA VOLTERETA (docs/sistemas/PLAN_PIRUETA_VOLTERETA.md)

- **El A-4 como avión acrobático.** El diseño se apoya en que los Blue Angels volaron el
  A-4F Skyhawk (1974–1986) con loops y verticales en su show — lo que legitima una pirueta
  vertical "imposible" en el juego. → Confirmar fechas y que el repertorio incluía loops y
  hammerheads. Los A-4B/C argentinos del 82 son más viejos y pesados: anotar que es licencia.
- **Bengalas: NO** (ya establecido — sin chaff ni bengalas en los A-4 del 82). La pirueta
  las reemplaza por vapor.

## EL RADAR QUE TE BUSCA (idea de las "estrellas", 10/9/2026)

Propuesta del autor: que sostenerse detectado por el radar suba un contador tipo GTA — mas
enemigos y, cerca del objetivo, Harriers — y que esconderse rasante lo baje, con una linea de
radio que lo narre ("parece que los perdimos").

**Lo que ya se dio por bueno** (base solida, no hace falta confirmarlo para avanzar):

- La flota britanica tenia **piquetes de radar** adelantados cuyo trabajo era ver venir los
  ataques a baja cota y **vectorear a los Sea Harrier** encima. Que el radar "te mande a buscar"
  no es licencia: es el diseno defensivo real.
- Los pilotos argentinos volaban a ras del agua por el **horizonte de radar**: contra un blanco
  pegado al mar el alcance util se desploma, y subir te hace visible desde mucho mas lejos. El
  techo de radar del juego (RADAR_ALT, y el FILO de las fases) traduce un fenomeno fisico real.
- Misiles de a bordo y CAP de Sea Harrier como respuesta a la deteccion: si.

**Lo que hay que confirmar antes de escribirlo como mecanica:**

1. **Perder el contacto.** ¿Con que frecuencia un blanco que bajaba al ras desaparecia de las
   pantallas? ¿Se lo daba por "contacto perdido" o se lo seguia por prediccion de rumbo?
2. **El tiempo de reaccion.** Desde que un piquete detecta hasta que una CAP esta encima:
   ¿minutos? Es el numero que decide si "bajar y esconderse" puede funcionar de verdad o si el
   Harrier ya te alcanzo igual.
3. **¿Se daba por derribado a alguien que volvio?** Hay reclamos de derribo inciertos de los dos
   lados en el conflicto, pero no tengo un caso documentado para apoyar la linea "creen que
   moriste". **Decision de diseno provisional:** la radio dice "LOS PERDIMOS" (contacto perdido)
   y no "te dan por muerto" — se sostiene con lo que ya sabemos, y ademas es mejor tension: si
   solo te perdieron, te pueden volver a encontrar.
4. **Los Harriers cerca del objetivo.** ¿La CAP se concentraba sobre la fuerza de desembarco o
   patrullaba adelantada? Decide si "mas cerca del blanco, mas Harriers" es fiel o es una
   comodidad de diseno.

> Nada de esto bloquea la mecanica: el bucle detectar → perseguir → esconderse → perder contacto
> se sostiene con lo de arriba. Lo que se confirme afina los NUMEROS y la linea de radio.

## ¿EL BARCO TE VEÍA VENIR? — la llegada rasante (pregunta del autor, 14/9/2026)

Pregunta: *«al estar llegando, el barco lo atacaba porque lo veía, o aunque venga rasante no se
veía hasta llegar?»* Importa para `docs/sistemas/MECANICAS_LLEGADA.md`: decide cuánto aviso tiene
el buque y por lo tanto cuánto fuego hay ANTES de la suelta y cuánto DESPUÉS.

**La respuesta es "depende de dónde", y son dos situaciones distintas:**

**1 · Mar abierto (Sheffield, Coventry/Broadsword, Glamorgan).** Volar a 15–30 m no te hacía
invisible: te bajaba el alcance. El horizonte de radar desde un mástil de ~25 m contra un avión a
15 m es de unos **35 km** en teoría; en la práctica el eco del mar (*clutter*) y las limitaciones
de los radares de la época (el Type 965 de vigilancia era malo a baja cota; el 992 servía) daban
detecciones típicas de **20–30 km**, y a veces bastante menos. A 900 km/h eso son **1,5 a 2
minutos** de aviso. Con ese tiempo el buque tiraba lo de largo alcance: **Sea Dart** (el Coventry
derribó dos A-4C así la mañana del 25/5, antes de hundirse) y **Sea Wolf** a corto alcance. Y
además el aviso llegaba por radio de los piquetes o de la CAP. **Conclusión de mar abierto: el
barco sabía que venías y te tiraba antes de que lo vieras bien.**

**2 · Bahías (San Carlos, Bahía Agradable, Fitzroy).** Las lomas tapaban el radar. Los aviones
entraban por sobre la costa y **aparecían de golpe a 2–5 km**: **segundos** de aviso, no minutos.
Ahí el fuego era de todo lo que apuntaba a ojo — Bofors, Oerlikon, GPMG, Rapier y Blowpipe desde
tierra, Sea Cat guiado a mano — y buena parte disparaba **mientras pasabas y después**, en la
salida. Los relatos británicos de San Carlos son de "los vimos cuando ya estaban encima".
**Conclusión de bahía: la sorpresa era mutua; el peligro grande estaba en la SALIDA.**

**Lo visual, en los dos casos:** un A-4 de frente y pegado al agua es una silueta chiquita contra
la bruma. Los vigías lo veían a **5–8 km**: 20–30 segundos. El Sea Cat y los cañones necesitaban
verte; por eso el fuego "de a ojo" arrancaba tarde y seguía en la salida.

**Lo que ya se dio por bueno (no hace falta confirmarlo para diseñar):**
- Rasante = menos alcance de radar, no invisibilidad. El FILO del juego traduce eso bien.
- En mar abierto había aviso y misil de largo alcance; en bahía, segundos y fuego de a ojo.
- La salida era más letal que la entrada: muchos derribos de A-4 fueron egresando (fuego del
  buque ya alertado + Harriers esperando). **Confirma "la vuelta es la guerra".**

**Para RASANTE (traducción a diseño, no bloquea nada):**
- **Misión en mar abierto** → el buque te ve 1–2 minutos antes: la llegada tiene **flak de lejos
  y UN misil lento visible** antes de la suelta (opciones "callar la AA" y "Sea Cat visible"),
  y el FILO estrangulado es lo que acorta ese aviso.
- **Misión en bahía (m5, m9)** → nadie ve a nadie hasta el cruce: la llegada es **altura y carril
  al pasar**, y el fuego explota **después**, en tu cola, arrancando la vuelta.
- El radar "que te busca" (sección de arriba) y la escalera de ruido del TEASER 2 ya son esto.

**Lo que hay que confirmar antes de escribir NÚMEROS:**
1. Distancia real de primera detección radar de los A-4 el 25/5 (Coventry/Broadsword) y el 21/5.
2. A qué altura iban en el tramo final (los relatos hablan de 50–100 pies; el pop-up para soltar
   subía a 150–300 pies): fija la banda de suelta del juego.
3. Cuántos derribos de A-4 fueron en la entrada vs en la salida (para el reparto de peligro
   ida/vuelta).

---

## ¿SE LE PASABA POR ENCIMA AL BUQUE? — la salida de la suelta (pregunta del autor, 23/9/2026)

Surgió armando LA SUELTA (`data/blanco.js`, prueba `t16`). El prototipo derribaba al que le
pasaba por encima al buque y obligaba a rodearlo por proa o popa. El autor preguntó si así pasaba.

**Lo que se sabe (de memoria, a confirmar con fuente):** no. La táctica de A-4 y Dagger era llegar
al ras, soltar muy cerca y **pasar por encima**, rozando los mástiles, y quebrar del otro lado.
Hubo aviones que tocaron antenas o mástiles al cruzar (se recuerda al menos un A-4 perdido contra el
mástil de una fragata en San Carlos). El peligro de la salida era el fuego del buque ya alertado y
los Harrier, no el sobrevuelo en sí — coincide con "la salida era más letal que la entrada" de la
sección anterior.

**✅ CONFIRMADO (23/9)** — captura compartida por el autor (resumen con fuentes: LA NACION,
Canal Encuentro, Instagram): los aviones **pasaban por encima del barco** justo después de soltar.
El perfil: aproximación a **10–15 m** del agua; lanzamiento a **~900 km/h**, apuntando al cuerpo
de la nave y soltando **muy cerca**, con la bomba en trayectoria **casi horizontal** al salir; y la
escapada, **"el salto"**: un palancazo violento para saltar por encima de la estructura y las
antenas, y volver a pegarse al agua del otro lado. Cierra con el juego: banda de soltar 8–18 m,
bomba que sale derecha (`BOMBA_PLANEO`), trepada sola en la cámara lenta. Lo que NO calza es la
velocidad: el juego vuela a ~440 km/h (630 con turbo).

**Decisión de diseño (23/9), no bloquea nada:** en LA SUELTA el avión pasa A TRAVÉS del buque y
el juego corta a negro: fin del ataque, y después la vuelta (o el recuento si la misión no tiene).

**A confirmar:**
1. El caso del A-4 contra el mástil: quién, qué buque, qué día.
2. A qué altura se cruzaba el buque después de soltar (por encima de los mástiles o entre ellos).

---

## LA NAFTA COMO ALCANCE (docs/sistemas/PLAN_NAFTA_ALCANCE.md, 23/9/2026)

Datos que trajo el autor y que quedaron como **provisorios** en el plan (van a `data/tuning.js` y a
la `ruta:` de cada misión, así que corregirlos es editar números):

1. **Alcance del A-4B/C sin tanques: 1.600–1.860 km** (860–1.000 NM). En el juego: 1.700 km. ¿Es
   alcance de ferry (ida sola, alto) o radio de combate? ¿Con qué carga?
2. **Cada tanque externo suma ~450 km** (240 NM). ¿Tanques de 300 galones? ¿Se soltaban vacíos o
   en el blanco?
3. **Al ras del mar el consumo era ×2 a ×3** el de crucero a 35.000 ft. En el juego: ×3 en la banda
   rasante.
4. **Perfil de la ida:** descenso a 180–150 km del blanco, nivelados a 110–130 km, a 5–10 m de las
   olas a ~670 km/h, y potencia máxima (780–900 km/h) en los últimos 50 km.
5. **KC-130 en la IDA:** cita a 370–450 km del blanco, a 12.000–20.000 ft, en silencio de radio y
   por encuentro visual. **En la VUELTA:** a 350–400 km del blanco.
6. **Subir en la vuelta** los hacía aparecer en radar y podía traer Sea Harrier. ¿Hay casos
   documentados de Harrier que alcanzaran A-4 en el ascenso?
7. **Las Chanchas que "arrastraban" A-4 perforados** hacia el continente: ¿qué día, qué tripulación?
   (candidato a ficha histórica).

---

## EL ESCAPE Y LA VUELTA (docs/sistemas/PLAN_VUELTA_REAL.md, 24/9/2026)

Texto que trajo el autor (resumen con fuentes de video): después de soltar, el salto por encima y
el escape en línea recta pegados al agua ("abrirse por los laterales era una sentencia de muerte");
la "viborita" para romper la puntería del artillero de popa; la reunión en silencio de radio a
20–30 millas con el jefe meciendo las alas; "mirame la panza" (inspección de daños por señas); la
Chancha que "los trajo a upa" con tanques perforados; y la eyección en el Atlántico Sur como última
opción. No bloquea nada — el plan usa números de partida.

**A confirmar:**
1. Alcance real de la artillería de popa (Bofors, Oerlikon) y del Sea Cat durante el escape.
2. A qué distancia del blanco se reagrupaba la escuadrilla (el texto: 20–30 millas).
3. Los casos de remolque con tanques perforados: se nombran a Benito Rotolo y Rubén Zini —
   confirmar nombres, grados, fechas y misiones.
4. Pilotos eyectados en el mar en 1982: cuántos, dónde, y cuántos fueron rescatados.

---

## ¿ATACABA UN SOLO AVIÓN? — la pasada de la escuadrilla (pregunta del autor, 24/9/2026)

Corrige un supuesto del PLAN_VUELTA_REAL (decisión 1: "el ataque era uno solo"). **No atacaba un
solo avión.** La escuadrilla (dos o cuatro aviones, de memoria) atacaba **junta y en fila**, cada
uno soltando en la **misma pasada**, separados por segundos. Lo que era único era la **pasada por
avión**: no se daba la vuelta para un segundo intento. Si el primero erraba, el que venía detrás
todavía podía pegar. Caso que se recuerda (a confirmar): el 25/5 dos parejas de A-4B atacaron al
Broadsword y al Coventry; las bombas de la primera pareja no hundieron nada, las de la segunda
hundieron al Coventry.

**A confirmar:** composición típica de las escuadrillas de A-4B en los ataques a buques, separación
entre aviones en la pasada, y el detalle del ataque del 25/5.

---

## La pantalla de derrota: los datos por causa (28/9/2026)

La pantalla de "perdiste" cuenta un dato de la guerra que tiene que ver con la causa
(`src/data/derrotas.js`, textos `hist_*` en `src/data/strings.js`). Están escritos genéricos a
propósito — sin fechas, nombres ni cifras exactas — pero conviene que un historiador los confirme:

1. **Bombas sin explotar / sin impacto directo:** "muchas bombas no explotaban o no daban directo en
   el blanco: los aviones no tenían sistemas modernos de puntería y todo dependía de la habilidad del
   piloto" (texto del autor). ¿Es justo para A-4 y Dagger/Mirage? ¿Qué mira usaban?
2. **Espoleta sin armar** al soltar tan bajo: ¿correcto como causa principal de las bombas que no
   estallaron?
3. **"Menos de 15 metros sobre el mar"** y **"más de 800 km por hora"** en vuelo rasante.
4. **Defensas:** el Sea Dart (largo alcance, flojo contra aviones pegados al agua) como el misil
   que obligaba a volar bajo; el Sea Wolf y el Sea Cat como defensa cercana (el Sea Wolf, bueno
   contra blancos bajos). Misiles portátiles y cañones de los buques; ¿los pilotos zigzagueaban al
   escapar de la artillería de popa?
5. **Sea Harrier con Sidewinder "de última generación"** (AIM-9L) como mayor amenaza.
6. **Bases a unos 700 km** y KC-130 reabasteciendo para que los aviones pudieran volver.
7. **Supervivencia en el agua** del Atlántico Sur: "minutos" para ser rescatado.
8. **El Sea Wolf** (28/9, mecánica nueva en la suelta): corto alcance, guiado desde la fragata,
   bueno contra blancos bajos; se dispara en salvas de dos. Su punto débil en el juego es la
   saturación — el 25/5 el sistema de la *Broadsword* no resolvió a dos A-4 que se cruzaban y no
   disparó —. ¿Correcto? ¿Qué buques lo llevaban (solo Type 22: *Broadsword*, *Brilliant*)? El
   juego lo pone en todo buque objetivo de la suelta, que no es fiel.
9. **El Sea Slug** (28/9): el autor lo imagina como el arma de las "bombas que caen en vertical"
   del pasillo (hoy genéricas: `death_bomb`, "Te alcanzó una bomba en el aire"). Lo que sabemos:
   misil antiaéreo de largo alcance de los destructores clase County (*Glamorgan*, *Antrim*), poco
   útil contra aviones rasantes; en Malvinas se usó en modo superficie contra tierra (el *Glamorgan*
   contra el aeropuerto de Puerto Argentino). El fuego naval contra tierra fue sobre todo de cañones
   de 4,5". ¿Qué representa mejor esas bombas: cañoneo naval o Sea Slug?

---

## LAS DOS BOMBAS: MK-17 y BRP-250 _(29/9/2026 — src/data/bombas.js)_

**Lo que el juego afirma:** hasta el 25 de mayo (M1–M6) el escuadrón vuela con **MK-17 de
500 kg, de origen inglés**: difíciles de embocar al ras, la espoleta necesita **más de 0,5 s de caída**
para armarse, y aun así detona según lo que cayó —10% recién armada, **50% pasado el segundo,
que es el techo**—: aunque hagas todo bien, la mitad no explota (la frustración es el diseño,
pedido del autor 30/9). Dato que trajo el autor: *"debían lanzarlas desde una altura mínima de
entre 150 y 200 metros, o contar con un tiempo de caída libre superior a 0,5 o 1 segundo a
velocidades de combate"*; el juego usa el tiempo de caída porque su altura está comprimida. Desde el **25 de mayo (M7)**, con **BRP-250 de 250 kg, de
origen español**, con la espoleta rehecha: explotan en el casco, visibles. El origen de cada
una se muestra como dato curioso (hangar y pantalla de derrota).

**A verificar:**
1. ✅ **El origen de la MK-17** — RESUELTO en ARMAMENTO_1982.md §4: **británica**, marcada
   *MADE IN ENGLAND*, compradas en 1970; 454 kg (1000 lb), que el juego redondea a 500.
2. ✅ **Qué es la BRP** — RESUELTO en ARMAMENTO_1982.md §4: la **BRP-250** (Expal) es la de
   **freno de paracaídas**; la de cola lisa es la **BR-250**. La ventaja al ras venía del
   paracaídas además de la espoleta. El juego hoy solo modela la espoleta.
3. **El retardo.** MEJORAS_PICHON §3 dice que a las BR-250 les pusieron **12 s de retardo**
   ("la explosión llega cuando ya te fuiste"). El juego, por pedido del autor, las hace
   explotar **a la vista** en el casco. Es licencia de juego.
4. **La fecha exacta** del cambio (el juego usa el 25 de mayo, M7).
5. **El Canberra** *(avión a futuro, 30/9)*: el autor lo anota con **cuatro bombas de 500 kg**,
   y confirma que eran **MK-17** (coincide con ARMAMENTO_1982.md §4). ¿Cuántas llevaba de verdad
   por salida (la bodega del B.62 admite hasta seis de 1000
   lb)? ¿Atacó buques al ras o solo de altura y de noche? ¿Cuántos se perdieron y cómo?
6. **El Hércules explorador** *(avión manejable a futuro, 30/9)*: ¿qué C-130 hicieron
   exploración marítima, desde cuándo y con qué método (radar propio o a ojo)? El autor confirma
   que **también volaban en rasante**. Se recuerda uno **derribado por un Sea Harrier el 1 de junio** en una de esas
   salidas, y ataques a buques tirando bombas **por la rampa trasera** — confirmar los dos antes
   de usarlos.

---

## LA VELOCIDAD DE CRUCERO EN RASANTE _(2/10/2026)_

**Dato del autor:** crucero en vuelo rasante **420 nudos = 777,84 km/h** (la cuenta da:
420 × 1,852). El juego hoy muestra ~330-370 km/h de crucero en el pasillo (el HUD pasa
unidades a km/h con `KMH_U = 4.2`, data/tuning.js) y ~630 con poscombustión.

**A verificar:**
1. ¿Los 420 nudos son del **Dagger** (Mirage 5, más rápido y limpio) o también del **A-4B**
   cargado? Un A-4B con bomba y dos tanques de 1.400 l es un avión pesado y con mucha
   resistencia; cabe que su crucero de ataque fuera menor que el del Dagger.
2. ¿Velocidad de crucero de la ruta, o de la corrida final de ataque (que suele ser mayor)?
3. **¿Qué velocidades MÁXIMAS manejaban?** El A-4B, el Dagger (y el resto del roster), al ras
   y cargados: el techo real de cada uno en la corrida de ataque y escapando, para fijar el
   tope del juego (hoy ~630 km/h con poscombustión).

**Decisión del autor (2/10):** por ahora queda como duda; el juego no cambia de velocidad.


---

## LA COBRA: ¿PODÍA FRENAR ASÍ UN A-4? _(4/10/2026)_

**Pedido del autor:** el freno del juego es una **Cobra de Pugachev** — la trompa sube hasta pasar
la vertical, la panza se planta contra el aire y el avión pierde velocidad de golpe sin perder
altura (data/moves.js `cobra`, tecla de freno [G] / L2). La referencia que mandó es un F-22.

**A verificar:**
1. La cobra pide **empuje vectorial** o una célula inestable con mucho margen de ángulo de
   ataque (Su-27, F-22). Un A-4B o un Dagger de 1982 no la podían hacer: entraban en pérdida.
2. ¿Cómo frenaba de verdad un A-4 en rasante? Tenía **aerofrenos** a los costados del fuselaje
   trasero (dos paneles que se abrían): ¿se usaban en la corrida de ataque o en la formación?

**Decisión del autor (4/10):** el juego manda — la cobra queda como el freno, aunque no sea
histórica.


---

## LAS VARIANTES DEL ESCUADRÓN: ¿CÓMO SE DIFERENCIABAN LOS AVIONES? _(8/10/2026)_

**Pedido del autor:** "no veo variedad de aviones del escuadrón, todos tienen el mismo avión —
deberían tener variantes". Hoy cada numeral (y cada Fiel) lleva otro **reparto** del camuflaje (más
marrón o más verde), otro **tono** (lavado por el sol y la sal, o recién repintado) y dos de cada
cinco, **bandas amarillas** de identificación en las alas (tools/blender/modelos.py, `_variantes`).

**A verificar:**
1. Las **bandas amarillas** de identificación: ¿las llevaban los A-4B/C, los Dagger y los Mirage
   en 1982? ¿Desde qué fecha, en qué lugar exacto (alas, deriva) y en todos los aviones o solo en
   algunos?
2. ¿El camuflaje marrón/verde de los A-4 variaba de un avión a otro (cada uno pintado con su
   patrón) o seguía una plantilla?
3. ¿Los Super Étendard y el A-4Q de la Armada tenían diferencias visibles entre aviones, más allá
   del número de cola?

**Decisión del autor:** pendiente; el juego ya lleva las variantes.


---

## LAS ESCARAPELAS EN LAS ALAS _(14/10/2026)_

**Contexto:** las ilustraciones nuevas del selector de avión llevan la escarapela celeste-blanca-celeste
arriba de cada ala, en los seis aviones (tools/blender/modelos.py, `insignias`).

**A verificar:**
1. ¿Los A-4B/C, Dagger y Mirage de la Fuerza Aérea llevaban escarapelas arriba de las alas en 1982, o
   solo en el fuselaje o la deriva?
2. ¿El Super Étendard y el A-4Q de la Armada llevaban la escarapela de la Armada (¿con ancla?) y la
   leyenda ARMADA, y dónde?

**Decisión del autor:** pendiente.


---

## EL CRUCERO ALTO: ¿A QUÉ ALTURA SUBÍAN Y DÓNDE BAJABAN? _(15/10/2026)_

**Contexto:** el autor preguntó si el avión debería poder subir a la altura a la que volaban cuando no
iban en rasante. En el juego las alturas están comprimidas unas 10 veces (radar a 20, techo del carril
a 68; la MK-17 real se soltaba a 150–200 m y la banda de suelta es 8–18). Se decidió **contar** la
trepada y la bajada con un corte a negro de una línea (fases con `corte:` en
src/data/pruebas_misiones.js) en vez de volarlas. Los textos dicen hoy «9.000 METROS» y «A 200 KM DEL
BLANCO».

**A verificar:**
1. ¿A qué altura cruzaban desde el continente los A-4B/C, los Dagger y los Super Étendard? (Se sabe en
   general un perfil alto-bajo-alto, con crucero entre 7.000 y 10.000 m, sin confirmar por avión.)
2. ¿A cuántos km del blanco empezaba el descenso al ras? ¿Variaba según el avión o el blanco (flota
   al norte de la isla, San Carlos, Bahía Agradable)?
3. ¿A la vuelta, a qué distancia volvían a subir? ¿Dependía de la nafta que les quedaba o de la
   amenaza de los Harrier?

**Decisión del autor:** pendiente.


---

## EL RADAR AGAVE DEL SUPER ÉTENDARD _(15/10/2026 — src/data/radar_propio.js)_

**Contexto:** el radar propio se prende y apaga con [Y], solo en el Super Étendard. Gasta carga, te
delata (suma a la barra del radar enemigo) y solo marca el blanco por encima del radar enemigo y a
menos de 90 km.

**A verificar:**
1. ¿A qué distancia enganchaba el Agave a un destructor Tipo 42? (Se usó ~50 millas, sin fuente.)
2. ¿A qué altura subieron los Super Étendard el 4 de mayo para prenderlo, y cuántos segundos lo tuvieron
   prendido?
3. ¿El Mirage 5P Mara tenía algún radar utilizable para buscar buques, o solo un telémetro?

_(22/12: los puntos 1 y 2 tienen respuesta con fuentes en "La cabina del Super Étendard en mayo de 1982", al final.)_

**Decisión del autor:** pendiente.


---

## EL CAMIÓN ANTIAÉREO: ¿HUBO RAPIER SOBRE CAMIÓN? _(15/10/2026)_

**Contexto:** el camión del juego (`aatruck`) es un Bedford MK —el 4 t del ejército británico en
Malvinas— con un lanzador Rapier en la caja (tools/blender/modelos_tierra.py, `camion_aa`).

**A verificar:**
1. Los Rapier de la T Battery (12th Air Defence Regiment) en San Carlos, ¿iban emplazados en tierra y
   remolcados por Land Rover, o hubo alguno montado sobre camión? El Tracked Rapier (sobre M548)
   existía en 1982, ¿se llevó a las islas?
2. Si no hubo, ¿el blanco pasa a ser un Rapier remolcado con su Land Rover, o un Bedford de
   abastecimiento (sin lanzador)?

**Decisión del autor:** pendiente; el juego sigue con el camión AA.


---

## EL ARMAMENTO DE CADA BUQUE: ¿QUÉ TENÍA ARRIBA EN 1982? _(15/10/2026 — docs/sistemas/PLAN_DEFENSAS_BUQUE.md)_

**Contexto:** el blanco final pasa a tener SISTEMAS que se pueden cañonear (lanzadores, directores,
radares, cañones, montajes AA), y el autor pidió que cada buque tenga el armamento real. La tabla
provisoria está en PLAN_DEFENSAS_BUQUE.md §4. Lo firme (Sea Dart y 4,5" Mk 8 en los Tipo 42, Sea Cat
y 4,5" en los Tipo 21, Sea Wolf en los Tipo 22) ya entra al juego; esto es lo que queda a confirmar.

**A verificar:**
1. **Montajes de 20 mm Oerlikon y 40 mm Bofors agregados para la campaña:** ¿cuántos llevaban la
   Glasgow, la Plymouth y la Glamorgan? ¿El Broadsword tenía Bofors de 40 mm?
2. **Los LSL (Sir Galahad, Sir Tristram):** ¿llevaban Bofors de 40 mm el 8 de junio, o solo
   ametralladoras?
3. **La Ardent el 21/5:** ¿las primeras bombas (Dagger, ~14:00) destruyeron el lanzador del Sea Cat
   en el techo del hangar, antes del ataque de los A-4Q de la Armada? Si es así, la misión r3 arranca
   con el Sea Cat ya fuera.
4. **La Glasgow el 12/5:** ¿el cañón de 4,5" estaba operativo durante el ataque de ORO? ¿El Sea Wolf
   de la Brilliant falló contra ORO por los aviones cruzándose (lo que dicen las fuentes británicas)?
5. **La Plymouth el 8/6:** ¿alcanzó a tirar Sea Cat? ¿Los Dagger la cañonearon con los DEFA de 30 mm
   además de las bombas?
6. **Las armas de los aviones:** A-4B/C/Q con dos Colt Mk 12 de 20 mm; Dagger y Super Étendard con
   dos DEFA de 30 mm. ¿Correcto para los aviones de cada salida?

**Decisión del autor:** pendiente; el juego sigue con la tabla provisoria.

---

## EL HÉRCULES BOMBARDERO (TC-68) _(16/10/2026 — docs/sistemas/PLAN_ROGUELIKE_SUELTOS.md §6)_

**Contexto:** el autor quiere un Hércules modificado jugable, con bombas (y cañones lentos, que son
licencia del juego). La referencia que trajo es un resumen de IA: *"adaptaron soportes bajo las alas
para que pudiera cargar y lanzar hasta 12 bombas de 250 kg"*.

**A verificar:**
1. ¿El C-130 **TC-68** soltaba las bombas desde **soportes bajo el ala** o **empujándolas por la rampa**
   trasera? (Hay relatos de las dos cosas; puede que haya sido distinto en cada salida.)
2. ¿**Cuántas** y de **qué peso**? (¿12 de 250 kg, u 8?)
3. ¿Qué atacó y cuándo? El petrolero *British Wye* (29/5) es el caso conocido; ¿hubo otros (el
   *Hercules* de bandera liberiana el 8/6)?

**Decisión del autor:** pendiente; el avión no está hecho.

---

## LA FICHA DE LOS BUQUES: TRES CLASES MAL PUESTAS _(16/10/2026 — src/data/ships.js `SHIP_CLASS`)_

**Contexto:** `SHIP_CLASS` agrupa los 14 buques en cuatro dibujos (t42, t21, log, cv). Para el dibujo
alcanza, pero tres nombres caen en una clase que no era la suya:
1. **HMS Broadsword** — fragata **Tipo 22** (Sea Wolf), no Tipo 21.
2. **HMS Glamorgan** — destructor **clase County** (Sea Slug, Exocet), no Tipo 42.
3. **HMS Plymouth** — fragata **clase Rothesay** (Tipo 12), no Tipo 21.

**A verificar:** que no haya otro en la misma situación, y si el juego quiere un dibujo propio para
cada clase o le alcanza con el más parecido.

**Decisión del autor:** pendiente; no bloquea nada.

## EL HERCULES BOMBARDERO (TC-68): QUE COLGABA Y DE DONDE _(16/10/2026 — tools/blender/modelos_hercules.py, src/data/cargas.js)_

**Contexto:** el autor lo pidió jugable con "hasta 12 bombas de 250 kg o 6 de 500 kg". Lo que se encontró:
- Aviacionline: el TC-68 se modificó en Córdoba con **dos afustes subalares**, un mecanismo de lanzamiento en
  la bodega y la mira de un Canberra.
- the48ers.com (piezas para modelismo): un adaptador para un **MER de seis bombas de 250 kg** (Expal) en cada
  pilón — 12 en total —, instalado en siete días.
- Las fotos que mandó el autor muestran el pilón bajo la raíz del ala, pegado al fuselaje, con bombas grises
  de anillo amarillo (y en otra, rojas de práctica).

**La fuente de un tripulante (18/12/2026):** Com. VGM (R) Roberto M. Cerruti, navegador del TC-68, en el *Boletín de la
Dirección de Estudios Históricos* n.º 7 de la Fuerza Aérea, pp. 19–26
(argentina.gob.ar/sites/default/files/2022/09/boletin-direccion-de-estudios-historicos-07.pdf). Leído:
- **Las reformas, la lista entera (p. 19):** cuatro tanques de combustible en la bodega; **dos MER** en las estaciones
  externas, con **hasta seis bombas de 250 kg cada uno (doce en total)**; mira de tiro **SFON, la del Pucará**, en el puesto
  del piloto; un botón en su volante para lanzar; y la caja de control de armas del lado del copiloto.
- **El cañón:** en esa lista **no figura ninguno**. Cerruti no dice expresamente que no lo tuviera: que no llevaba se deduce
  de la lista. Aparte, cuenta que Estados Unidos sí tenía C-130 artillados, "de una forma distinta".
- **La mira:** queda resuelta, **del Pucará**. Aviacionline decía de Canberra. En el mismo boletín (p. 20) el comodoro Cano
  llama "lanzadores de bombas de Canberra" a los **portabombas**, no a la mira; puede venir de ahí la confusión (inferencia).
- **El ataque (pp. 21–22 y 26):** vuelo bajo a 40 pies (12 m) hasta el buque; suelta a **130 pies (40 m) y 290 nudos**, los
  parámetros de armado de las bombas. El 29/5, contra el *British Wye*, salieron **todas juntas, en salva**: la tripulación
  no sabía que estaban conectadas así, y después pidió cambiarlo.

**Otras fuentes (18/12; la del Ministerio, leída; las otras dos, vía DEMO):** argentina.gob.ar/node/503666 (dos MER que venían de A-4, mira de Pucará, disparador en
el volante, ocho bombas de 250 kg sobre el *British Wye*), La Nación del 1/4/2022 y la galería de Aviacionline: describen
bombas y portabombas, y ninguna menciona un cañón. **8 y 12 no se contradicen:** doce es la capacidad; ocho, lo que esa
página dice que se tiró ese día.

**En el juego (18/12):** se le sacó el cañón central, que era invento nuestro. La carga no se tocó: 12 de 250 kg.

**A verificar:** si alguna vez voló con **6 de 500 kg** (sigue sin fuente; está en data/cargas.js), y qué bomba exacta llevó
contra el *British Wye* (29/5) y el *Hercules* (8/6).

**Decisión del autor:** el cañón, afuera ("se le saca el cañón", vía DEMO, 18/12). Lo demás, pendiente; no bloquea nada.

## LOS AVIONES DE LAS MISIONES SECUNDARIAS, JUGABLES _(16/10/2026 — tools/blender/modelos_aviones.py, src/data/planes.js)_

**Contexto:** el autor pidió que todos los aviones de las secundarias (MISIONES_SUELTAS.md) se puedan elegir
en POR LA PATRIA y CICLO DE MUERTE: Learjet 35A, Cessna Citation, Swearingen Merlin, Mitsubishi MU-2,
Aerostar, Rockwell Turbo Commander y FMA Guaraní II (Escuadrón Fénix), Lockheed SP-2H Neptune, FMA IA-58
Pucará, Aermacchi MB-339A, y vuelve el Pampa (con su placa: voló en 1984). Medidas reales; pinturas:
- **MB-339A:** arena oscuro y verde arriba, panza blanca, desde abril de 1982 (modelersite; las calcas del
  4-A-115 citan FS34258, FS33564 y FS17925). Coincide con lo que se sabe; falta una fuente argentina.
- **Neptune:** ✅ resuelto por el autor (16/10, con fotos y un perfil del 2-P-112): camuflaje **gris azulado y
  verde** arriba, panza clara, trompa vidriada, «112» en la nariz y «2-P-112» con la bandera en la deriva.
- **Learjet 35A (T-24):** blanco con franja azul. **Sin fuente** del esquema de 1982.
- **Los civiles del Fénix:** blanco con una franja de empresa (marrón, azul o roja) — inventadas.

**A verificar:** el esquema real del Learjet T-24 y de los Neptune; si el **Guaraní II** voló de verdad con el
Fénix (figura en la referencia que mandó el autor); que el Neptune guió a los Super Étendard el 4 de mayo.
**Licencia del juego:** los del Fénix y el Neptune no llevaban armas — en el juego tienen un cañón liviano.

**Decisión del autor:** pendiente; no bloquea nada.

## CUANTOS HUBO Y CUANTOS SE PERDIERON, POR AVION _(17/10/2026 — src/data/planes.js `guerra`, la franja de la pantalla del avion)_

**Contexto:** el autor pidió, en la franja de la Fuerza Aérea y la Armada, "cuántos tuvimos en la guerra y cuántos
perdimos", de fuentes argentinas. Perdidas FAA: Anexo de bajas (es.wikipedia, con datos de la FAA), 1982malvinas.com,
malvinense.com.ar. Armada: armada.mil.ar (A-4Q), zona-militar (Super Étendard), 1982malvinas.com (MB-339).
**A verificar:** las cantidades EMPEÑADAS no tienen fuente argentina (30 A-4B, 27 Dagger, 8 A-4Q salen de la tabla
de en.wikipedia); el **MB-339** varía: 7 movilizados y 5 perdidos (fuentes argentinas) contra 6 y 2 (en.wikipedia);
el **Pucará** suma distinto según quién cuente (24 en las islas, todos perdidos: 11 capturados y 13 accidentados, o
11 destruidos, 6 capturados y 13 accidentados).

**Decisión del autor:** pendiente.

---

## LAS CARTAS DE INTELIGENCIA Y TÁCTICA _(18/10/2026 — src/data/banco_suelto.js, docs/sistemas/PLAN_ROGUELIKE_SUELTOS.md §5)_

**Contexto:** once cartas nuevas del banco de los modos sueltos salen de hechos de 1982. El efecto de juego es
licencia; el hecho que las nombra tiene que estar bien antes de que el texto de la carta pase al guion.

**A verificar:**
1. **RADAR MALVINAS:** ¿el TPS-43 de Puerto Argentino (y el CIC Malvinas) avisaba a los aviones de ataque por
   radio de las patrullas de Harrier?
2. **EL NEPTUNE:** ¿el SP-2H Neptune de la Armada ubicó a la flota antes del ataque al *Sheffield* (4/5)?
3. **EL TRACKER:** ¿18 radares identificados (MEJORAS_PICHON §8)?
4. **GUERRA ELECTRÓNICA DEL EJÉRCITO:** ¿interferían o solo escuchaban? (la carta asume que "ensuciaban")
5. **BARRIDO DE MIRAGE:** ¿los Mirage III salían a barrer en alto para llevarse a los Harrier lejos de las
   escuadrillas de ataque? ¿Desde cuándo?
6. **ESCUADRÓN FÉNIX:** ¿los Learjet civiles hacían de señuelo (eco de escuadrilla) además de guía y relevo?
7. **ATAQUE COORDINADO:** ¿del 21 al 25/5 se atacó a propósito desde varios rumbos a la vez para saturar las
   defensas, o fue el resultado de la llegada de escuadrillas?
8. **CONOCER EL TERRENO:** ¿hay testimonios de pilotos que aprendieran el terreno de las islas para volar a ras?
9. **LA ITB:** el Exocet MM38 en tierra que dio al *Glamorgan* (12/6) — ¿hubo otros disparos?
10. **SEGUNDO KC-130:** ¿eran dos los KC-130 (TC-69 y TC-70)?
11. **KIT DE SUPERVIVENCIA:** ¿cómo se rescataba a un piloto eyectado sobre las islas (quién, en cuánto tiempo)?

**Decisión del autor:** pendiente; las cartas ya están en el juego con su texto provisorio.

## La sal en el parabrisas y el SILICONADO M-60 (17/11/2026)

**Contexto:** el autor pidió la costra de sal en el parabrisas al volar rasante (systems/salitre.js) y la carta
SILICONADO M-60 que la evita. Su texto: salitre cristalizado, plancton y algas quemados contra el vidrio caliente,
una capa que ni la lluvia ni los limpiaparabrisas sacaban; pilotos que perdían la vista de frente y aterrizaban
mirando por el costado o guiados por radio.

**A verificar:**
1. ¿Hay testimonios concretos (piloto, avión, fecha) de aterrizajes con el parabrisas tapado de sal?
2. ¿Se trataba el parabrisas con algo (silicona, repelente) antes de salir, o se limpiaba solo en tierra?
3. ¿La parte orgánica (plancton, algas que teñían la capa) está documentada o es inferencia?

**Decisión del autor:** pendiente; la carta dice que el aerosol es del juego.

**19/11/2026 — se lava en la nube.** El autor eligió que la costra se lave ADENTRO DE LA NUBE (y despacio bajo la
lluvia); subir sin nube ya no limpia (subir solo deja de juntar sal, pero no despega la costra). Sobre la pregunta 2,
el autor cuenta que el A-4B no tenía sistema propio y que usaban un lubricante tipo WD-40: es la carta SILICONADO M-60.

4. **CONTRADICCIÓN A RESOLVER:** el texto original del autor decía que "ni la lluvia ni los limpiaparabrisas sacaban"
   la capa. Si eso es lo documentado, la nube tampoco la sacaría. Se dejó la nube por juego; confirmar.
5. **EMPAÑADO (19/11):** ¿se empañaba el parabrisas o la cúpula del A-4B por dentro? Lo típico es al bajar rápido
   desde la altura fría al aire húmedo de abajo. ¿Tenía desempañador (aire caliente)? ¿Hay testimonios de Malvinas?
   Si se confirma, podría ser mecánica: al bajar de la nube, el vidrio se empaña un rato.

## El teatro de las islas (24 de mayo de 1982) — 19/11

Del orden de batalla de `src/data/islas_teatro.js` (plan: `docs/proyecto/PLAN_TEATRO_MALVINAS.md`). Hoy va como ejemplo del tipo, no como registro:

- **¿Que buques estaban fondeados en la Bahia San Carlos el 24 de mayo?** Puestos: Plymouth, Stromness, Sir Galahad, Sir Lancelot, Sir Geraint, Antelope (que exploto la noche del 23 al 24: ¿va hundiendose o no va?). Broadsword y Yarmouth de piquete en la boca; Coventry al norte de Isla Borbon (hundido el 25).
- **Las mallas no son las de cada clase:** el Plymouth y el Yarmouth (clase Rothesay) y el Broadsword (Tipo 22) usan la fragata Tipo 21; el Stromness (abastecimiento) usa el buque de desembarco.
- **Las PAC:** ¿donde estaban de verdad las estaciones de patrulla de los Sea Harrier ese dia? Puestas: Estrecho norte y sur, Gran Malvina y norte de la Soledad.
- **Las bases argentinas en la Gran Malvina** (Puerto Yapeyu, Bahia Fox): ¿antiaereo de tubo, cuanto y donde?
- **Las posiciones** de todo son aproximadas (~1 km) y se acomodan al terreno del DEM.

- **Zonas de radar (20/11)** — `data/islas_teatro.js RADARES`. ¿Que alcance util tenia el TPS-43 de Puerto Argentino hacia el oeste con el relieve de la Soledad (en el juego, 55 km)? ¿El Tipo 965 del Coventry y el 967/968 del Broadsword el 24-25 de mayo (en el juego, 38 y 24 km)? ¿Habia radar propio en la cabeza de playa de San Carlos ademas de los buques (en el juego, 18 km sobre la bahia)? ¿A que altura dejaba de verte (en el juego, 45 m sobre el suelo)?

## El clima y el frio (20/11)

De `src/data/islas_clima.js` y `src/data/frio.js`. Los numeros son de juego:
- ¿Cuantos dias de fines de mayo / junio de 1982 fueron cubiertos, de llovizna, de chubascos, de temporal, de nevisca, de niebla o despejados? (hoy van como pesos 3 / 2,2 / 2 / 1 / 1,4 / 1 / 1,4).
- ¿Temperaturas al nivel del mar en las islas en esas fechas (en el juego, de 0,5 a 5 °C) y en las bases del continente (Rio Gallegos, San Julian, Rio Grande) al despegar?
- ¿A partir de que temperatura perdia presion el neumatico de los Colt Mk 12 del A-4B (en el juego, -2 °C y peor hasta -10)?
- ¿La sal en el parabrisas dependia de la temperatura? (en el juego, solo con 6 °C o menos, por pedido del autor)
- El frio por avion (`src/data/perfiles.js` `frio`) sale de `docs/historia/CLIMA_FRIO_AVIONES.md`, que tiene sus 12 dudas al final: entre otras, las fallas de arranque e hidraulicas en las bases frias (sin fuente directa), que version del Colt Mk 12 llevaban los A-4 argentinos (la Mod 0 es la neumatica) y el antihielo de Dagger, Super Etendard, Pucara, MB-339, Guarani y CH-47C. Faltan leer enteros *La Fuerza Aerea en Malvinas* Tomo II y *Helicopteros de Malvinas* (ATTA).

## El rescate del Belgrano (libro de vuelo r6) — 21/11

De `src/data/libro_vuelo.js` (r6) y `src/data/busqueda.js`. Lo confirmado: la Armada (argentina.gob.ar/armada/crucero-ara-general-belgrano) y el Boletín del Centro Naval 829. El 2-P-112 buscó de noche unas nueve horas, muy bajo, sin indicios, y volvió a su base a las 06:30; hacia las 05:00 lo relevó el 2-P-111 (con un motor que consumía aceite de más), también muy bajo por el techo de nubes; poco después de las 09:00 vio una mancha de aceite de unos 300 m de ancho que se extendía al SE y abrió una búsqueda en cuadrados crecientes; fueron para allá el D-26, el D-29 y el A-3.

- **Las horas de despegue** (el rótulo del despegue): en el juego, el 2-P-112 a **≈21:30 del 2 de mayo** (sale de restar las nueve horas a su regreso de las 06:30) y el 2-P-111 a **≈03:00 del 3 de mayo** (un artículo de MDZ dice "despegó a las 03:00 de Río Grande", pero hablando del 2-P-112 y no queda claro de qué día). ¿Cuáles son las horas reales?
- **La base:** ¿salieron los dos de Río Grande? (puesto así).
- **El libro del autor** (`LIBRO_DE_VUELO_MISIONES_REALES.pdf`, 21/11; fuentes Crítica Sur, Diario Nuevo Día, Fundación Malvinas, Armada) dice: el primer Neptune voló **de madrugada** y no encontró nada; el segundo salió en cuanto aterrizó el primero; hacia las 9 la mancha, a las **13:15 las balsas** («¡Balsa a las 11!»), **las perdieron por no tirar humo** y las recuperaron entre las 13:20 y las 13:45; subieron en círculos hasta que el radar del **Piedra Buena** las tomó; el indicador de nafta estaba **roto** y calculaban a mano; aterrizaron con menos de 10 minutos de autonomía; hubo una falsa alarma de submarino por las sonoboyas. Choca con la Armada en la hora del primero (¿de noche desde las ≈21:30 o de madrugada?).
- **El autor dijo "el de la madrugada encuentra"**; las fuentes dicen que la mancha se vio poco después de las 09:00 y que las balsas las encontró un Neptune hacia el mediodía, "casi sin combustible". En el juego el 2-P-111 (el de la madrugada) ve la mancha y las balsas.
- **El humo y los círculos** son mecánica de juego, pedida por el autor: marcar las balsas con humo "porque si no las perdés" y subir en círculos "para que el destructor las tome". ¿Llevaban marcadores de humo los Neptune? ¿Orbitaron sobre las balsas para guiar a los buques (por radar o por radio)?
- **La búsqueda en espiral** del autor: según el Boletín 829 fue en cuadrados crecientes ("búsqueda cuadrada expandida") y al final en piernas paralelas.
- **Dónde:** el crucero se hundió en 55°24′S 61°32′O; la zona del juego está un poco al SE (las balsas derivaron unos 80 km al SE).
- **El techo de nubes a 150 m** y el temporal: puestos por el autor; las fuentes dicen "bajo techo" sin la cifra.
- **Helicópteros:** el autor los quiere como opción; no se encontró registro de helicópteros en la búsqueda aérea. ¿Cuáles fueron, si hubo?
- **Los otros aviones de apoyo** (Beechcraft B-200, Electra L-188, Fokker F-28) no existen en el juego todavía.
- **(25/11) Las zonas del radar y un solo Neptune:** el autor pidió buscar la mancha con el radar en zonas «?» de la barra (más alto, más chance) y después las balsas a ojo en mar abierto; se vuela solo el 2-P-111. Lo que se sabe (Infobae 21/11/2023, Diario Nuevo Día 2/5/2025, Wikipedia «Escuadrilla Aeronaval de Exploración»): **ninguna fuente da la altura de búsqueda**, solo el techo de nubes a 150 m y "muy baja altitud"; las balsas se vieron **a ojo**; la mancha, entre las 09:00 y las 09:20 (unas 10 millas de largo); el radar se usó para que el Piedra Buena tomara al avión. Que el APS-20 encontrara la mancha es **licencia de juego**. Las horas siguen sin cerrar: Wikipedia pone al 2-P-111 despegando unos 15 minutos antes de que aterrizara el 2-P-112 (06:30), no a las ≈03:00 del juego; y las balsas, de 09:55 (contacto por radio, Wikipedia) a 13:15–13:20 (Infobae, Fundación Malvinas).
- **El radar del Neptune falla en el juego** (se corta y vacía la carga): el 4 de mayo el del 2-P-112 quedó fuera de servicio a las 09:30 y el radarista reemplazaba los cristales a mano (Infobae).

## Los buques de las islas: armas, bombas y lo nuestro en el agua (21/11)

De `src/data/islas_teatro.js` (BUQUES, DEFENSA, BOMBA, FUSILES). Los números son de juego:
- **Las defensas por clase:** Tipo 42 con Sea Dart (largo) y cañón de 4,5"; Tipo 21 y Tipo 12 con Sea Cat; Tipo 22 (Broadsword) con Sea Wolf; los logísticos y las LCU, solo ametralladoras. ¿Es así para cada buque del 24 de mayo?
- **Las bombas:** en el juego pega el 60% de las que caen sobre el casco, detona el 7% de las que pegan, perfora el 88% en el centro (55% en las puntas) y la mitad atraviesa. ¿Hay una cifra documentada de bombas que no estallaron en mayo de 1982?
- **Los portaaviones** (Hermes e Invincible) van contra el borde este del mapa; en la realidad estaban mucho más al este. ¿Distancia típica a las islas en mayo?
- **Lo nuestro en el agua el 24 de mayo:** se pusieron el ARA Bahía Buen Suceso en Bahía Fox (dañado el 16), el costero Monsunen cerca de Darwin y el guardacostas GC Islas Malvinas de Prefectura en Puerto Argentino. ¿Dónde estaba cada uno ese día? ¿Hubo otros?
- **Las LCU** de San Carlos: nombres puestos como ejemplo (F1, F4, T2: las de Fearless e Intrepid).
- **Los blindados** británicos (Scorpion / Scimitar) en la cabeza de playa: ¿cuántos y dónde?

## Las láminas del libro de vuelo (23/11)

De `tools/blender/armar_laminas.py` (`assets/libro/`), las del Invincible:
- **El mapa** (`mapa_invincible`) es esquemático: la ida pasa al sur de las islas, la cruz del reabastecimiento con los KC-130 va en ~61,2°O 53,0°S y el blanco en ~56,0°O 52,45°S. ¿Dónde cargaron de verdad y dónde estaba el grupo de portaaviones el 30 de mayo?
- **El Invincible** es un modelo simple hecho para la lámina (cajas): la rampa va a 9° (la real era de 7°) para que se lea.

## El sobrevuelo desde Puerto Argentino (23/11)

De `src/data/islas_teatro.js` (`SOBREVUELO`): el sobrevuelo de JUEGO RÁPIDO despega de la BAM Malvinas con un MB-339A (el avión de Owen Crippa, 21 de mayo) o un Pucará.
- **La pista:** se puso en ~57,777°O 51,686°S con rumbo ≈260° (pista ≈08/26). ¿Orientación y largo reales de la pista de Puerto Argentino en 1982?
- **El avión de Owen Crippa:** ¿matrícula del MB-339A que voló el 21 de mayo contra el Argonaut? (en el juego no se muestra todavía).

## Super Étendard, Dagger y Mirage: frío, sal, radar y el ras (23/11)

Del autor, puestos en `src/data/perfiles.js`, `src/data/radar_propio.js` y `src/data/planes.js`:
- **Super Étendard sin hielo en las alas** y la sal del parabrisas mucho más lenta (`frio.hielo: 0`, `frio.sal: 0.35`), por "un sistema de soplado caliente". ¿Qué antihielo tenía de verdad (alas, tomas, parabrisas)?
- **Dagger y Mirage con radar** (decidido con el autor: CORTO, 15 km / 700 m de pasillo). Lo registrado: el Dagger llevaba el telemétrico Elta EL/M-2001B (mide distancia, no busca); ¿y el Mirage 5P?
- **Mirage 5P sin sonda** de reabastecimiento (el Dagger ya no la tenía). ¿Los 5P que llegaron de Perú tenían sonda?
- **El ala delta al ras** (Dagger y Mirage): por debajo de 25 m no salen las piruetas de giro cerrado ni los frenos ("su ala en delta perdía energía rápidamente al girar cerrado"). El número es de juego.
- **Los Super Étendard del 30 de mayo:** en EL INVINCIBLE la placa del escuadrón dice 3-A-202 y 3-A-205 (`data/libro_vuelo.js` r5). ¿Qué matrículas volaron ese día?

## Las tarjetas de contexto del libro: HOY · ANTES · EL PLAN (23/11)

Reescritas en `src/data/libro_vuelo.js` (`R1_CONTEXTO` … `R5_CONTEXTO`) como el plan contado a todos los pilotos. Casi todo sale de lo que ya estaba; lo NUEVO, a verificar:
- **R1 · ANTES:** "El 2 de mayo un submarino británico hundió al crucero General Belgrano." (el HMS Conqueror).
- **R1 · HOY:** la flota "al este de las islas". ¿Dónde estaba el grupo del Sheffield el 4 de mayo respecto de las islas?
- **R4 · HOY:** el 8 de junio "los británicos mueven tropas hacia Bahía Agradable" (el desembarco en Fitzroy / Bahía Agradable). ¿Cómo lo sabían los pilotos argentinos esa mañana?
- **R5 · ANTES:** "De los cinco Exocet se usaron cuatro: dos contra el Sheffield el 4 de mayo y dos contra el Atlantic Conveyor el 25." ¿Confirmado que fueron dos y dos?
- **R5 · HOY:** el Invincible "al este de las islas", y "desde ahí despegan los Harrier".

## La Plymouth (r4) — 26/11

- **La bomba:** el PDF del autor dice BR-250 (lisa); el juego usa la BRP-250 (la única de 250 kg que tiene). ¿Cuál llevaban PERRO y GATO?
- **Las espoletas:** según la Presidencia, ninguna de las cuatro explotó de forma normal; en el juego la BRP-250 detona casi siempre (desde el 25/5). ¿Se refleja?
- **El punto de quiebre:** «sobre isla Jorge, a unos 128 km». ¿128 km de dónde: de la base o del blanco? Decide dónde bajar al ras en la ruta.
- **El clima:** despejado en la base, lluvia en otra zona y tormenta a la vuelta. El pasillo no cambia el clima por tramo: hoy se vuela despejado de punta a punta.

## La Glasgow (r2) — 29/11

- **¿Bombardeaban las dos?** El texto dice que la Glasgow y la Brilliant "bombardean desde el mar". La Brilliant (Tipo 22 Batch 1) no tenía cañón: tiraba la Glasgow con su 4,5" y la Brilliant la escoltaba con el Sea Wolf. La lámina dibuja eso; el texto sigue igual hasta que lo decidas.
  - **Respuesta (22/12): el cañoneo solo pudo ser de la Glasgow. Seguridad alta.** El primer lote del Tipo 22, el de la Brilliant, se diseñó sin cañón principal: lo más grande que tenía eran Bofors de 40 mm (https://en.wikipedia.org/wiki/Type_22_frigate, https://en.wikipedia.org/wiki/HMS_Brilliant_(F90)). La Glasgow cañoneaba con su 4,5" (https://en.wikipedia.org/wiki/HMS_Glasgow_(D88)), que después se trabó (https://www.airuniversity.af.edu/JIPA/Display/Article/3004451/).
  - **La versión argentina dice dos:** el Comunicado n.º 44 del Estado Mayor Conjunto informó que "dos fragatas inglesas efectuaron cañoneo sobre Puerto Argentino" (https://fundacionmalvinas.org/12-de-mayo/). + INVESTIGACIONES lo lee así: los buques eran dos, pero uno solo tenía con qué tirar a tierra. El comunicado da las 11:32; otro parte de la misma página, de 10:30 a 12:16.
  - **Texto propuesto:** "La Glasgow bombardea Puerto Argentino; la Brilliant la cubre." / "Glasgow shells Puerto Argentino; Brilliant covers her." Lápiz: "la Glasgow / bombardea" y "la Brilliant / la cubre" ("Glasgow / shells", "Brilliant / covers her"). El autor decide, porque se aparta de la letra del comunicado.
- **¿Cómo cayeron los tres de CUÑA? (22/12)** Dos por Sea Wolf y uno contra el mar, al esquivar otro misil. **Seguridad alta en el dos más uno; media-alta en quién fue cada uno.**
  - **Versión argentina (Fuerza Aérea, Dirección de Estudios Históricos,** https://www.argentina.gob.ar/fuerzaaerea/direccion-de-estudios-historicos/mayo**):** Nívoli, alcanzado por un Sea Wolf antes de llegar al blanco. Ibarlucea, por otro, después de lanzar su bomba. Bustos, ya en el escape, chocó contra el mar al tratar de esquivar un misil. Coincide https://fundacionmalvinas.org/los-valientes-halcones-del-12-de-mayo-de-1982/. Volvió solo Vázquez.
  - **Versión británica:** dos derribados por Sea Wolf y el tercero al mar tratando de evadir el misil, sin decir quién (https://www.naval-history.net/F64-Falklands-Argentine_aircraft_lost.htm). La Air University, de Estados Unidos, da los mismos nombres que la Fuerza Aérea.
  - **En desacuerdo:** Wikipedia en inglés (HMS Glasgow) da a Bustos e Ibarlucea por derribados y a Nívoli al mar, evadiendo restos. Un resumen diario de fundacionmalvinas.org/12-de-mayo atribuye los dos derribos a la "artillería antiaérea". Queda la versión de la Fuerza Aérea.
  - **El juego hoy:** "los Sea Wolf de la Brilliant bajaron a tres" (`libro_vuelo.js`, R2_LO_QUE_PASO, y la carta del Sea Wolf en `album.js`) no es exacto. El comentario "bajo a dos" sí.
  - **Texto propuesto:** la línea tipeada "De ocho A-4B volvieron cuatro." queda igual (el cuarto fue Gavazzi, de ORO, derribado por fuego propio). Lápiz: "tres de CUÑA: / a dos les dio / el Sea Wolf; / uno tocó el mar / al esquivarlo" / "three from CUÑA: / two hit / by Sea Wolf; / one hit the sea / evading it". Texto largo: "Los Sea Wolf de la Brilliant bajaron a dos de CUÑA; el tercero se estrelló en el mar al esquivar otro." / "Brilliant's Sea Wolf brought down two of CUÑA; the third hit the sea evading another."
- **Resuelto (22/12):** el autor aprobó las dos correcciones y ya están en el libro (`libro_vuelo.js`, R2_CONTEXTO y R2_LO_QUE_PASO), en español e inglés, sin commitear.
- **¿Dónde estaba la Glasgow el 12 de mayo, cuando la atacó ORO? (18/12, mapa del libro de vuelo)** El juego dice "dos buques en el estrecho" (`libro_vuelo.js`, r2). No está verificado si eran el estrecho de San Carlos o las aguas frente a Puerto Argentino. Mientras tanto, el mapa marca el blanco con una zona "?" y sin punto. El autor lo va a revisar en el documental.

## La hora del Sheffield (r1) — 22/12

- **¿A qué hora lanzaron? A las 11:04, hora argentina.** El libro está bien. **Seguridad alta en la versión argentina.**
- **Fuentes argentinas:** "A las 1104 horas" iniciaron el ataque y Bedacarratz disparó "de inmediato"; Mayora, segundos después (https://fundacionmalvinas.org/coan-el-hundimiento-del-hms-sheffield/). También las 11:04 en https://www.infobae.com/sociedad/2023/05/04/el-ataque-mortal-al-sheffield-el-valor-de-los-pilotos-los-temibles-exocet-y-una-operacion-planeada-al-detalle/ y en La Nación (26/8/2026).
- **Fuentes británicas:** la cronología del anexo H de la Junta Investigadora, según la transcribe Fernando Fontenla, pone los lanzamientos a las 14:02:02 y 14:02:10 y el impacto a las 14:03:00 (http://fernandofontenla.com.ar/index-en.php?sec=the-last-exocet-and-the-hms-invincible-1). Fontenla aclara que las dos horas de lanzamiento son supuestas. En el relato, la misma página da el impacto a las 14:04. No se pudo bajar el informe original.
- **Por qué aparece 11:02 / 11:04:** con tres horas de diferencia, 14:02 y 14:04 son 11:02 y 11:04. Es una inferencia: esa pareja parece venir del reloj británico. + INVESTIGACIONES no encontró en el repo la nota del álbum que las menciona.
- **No mezclar los dos relojes:** el misil tardó un rato en llegar, así que "lanzamiento 11:04" no va con "impacto 11:04". Con el lanzamiento a las 11:04, no poner hora de impacto: ninguna fuente argentina leída la da.
- **Texto:** sin cambios. "A las 11:04 lanzaron los dos." / "At 11:04 both of them launched." Lápiz, si hace falta: "11:04, / hora argentina" / "11:04, / Argentine time". Si el álbum dice 11:02, corregirlo a 11:04 y sacar la hora de impacto.

## El reloj de combustible — 29/11

- **¿Un reloj o varios?** El juego muestra un solo reloj (interno + externos) con un corte por tanque, y los externos se vacían primero, a la par. ¿El A-4 tenía un solo indicador del interno y los externos solo con luz de vacío o selector? ¿El orden de transferencia era externos → interno?

## Los aviones PRÓXIMAMENTE — 29/11 (data/planes_proximos.js)

- **A-4C (Grupo 4, San Julián):** ¿qué día fija su misión sobre San Carlos? En el libro va "FECHA A CONFIRMAR". ¿Cuántos se perdieron?
- **Mirage IIIEA (Grupo 8):** la ficha dice que el 1 de mayo se perdieron dos (uno ante un Sea Harrier y otro por la propia antiaérea sobre Puerto Argentino, que en la ficha va como "perdimos dos"). ¿Base de despliegue, Río Gallegos?
- **Canberra B.62 (Grupo 2, Trelew):** la ficha dice dos perdidos (1 de mayo por Sea Harrier, 13 de junio por Sea Dart del Exeter). ¿Carga real por salida? (ya anotado en "LAS DOS BOMBAS").

## La nafta en litros — 29/11 (data/tuning.js LITROS_INTERNO / LITROS_TANQUE)

- **Capacidades:** el reloj de nafta muestra litros con números aproximados de fichas: A-4B/Q 3.000 l internos y tanques de 1.140 l (300 gal) — ¿los de ala de la FAA eran de 300 o de 150 gal?; Super Étendard 3.270 l y su tanque de 1.100 l; Dagger 3.300 l y tanques de 1.300 l; Hércules 26.300 l; Neptune 12.700 l. La cuenta interna sigue en km: cambiar estos números solo cambia lo que se lee.

## La carga máxima y la India del Dagger — 4/12 (data/cargas.js COLGADO_MAX)

El autor fijó el tope: **3 elementos entre tanques y bombas** (3 tanques, 2 tanques + 1 bomba o 3 bombas). Es lo que dice ARMAMENTO_1982.md del A-4B/C con sus 3 pilones. La **India del Dagger** queda como excepción: 3 tanques + 2 bombas de 250 kg en un tercer punto, el ala media. La decisión del autor es mantenerla mientras ese sistema exista en el juego. La India vino de un buscador con IA el 10/10 y nunca se verificó (MEJORAS_PICHON.md).

- **¿Existió la «configuración India»?** ¿Con ese nombre, y con tanques en el ala interna y en la panza y bombas en el ala media?
- **¿Cuántos puntos de carga usó el Dagger en Malvinas?** ¿Podía colgar 5 cosas a la vez?
- **¿Qué bombas y cuántas?** ¿Dos BR-250 lisas? El libro de vuelo se lo pone a PERRO y GATO en la Plymouth (r4): «2 BOMBAS DE 250 KG + 3 TANQUES».
- **Referencia que trajo el autor (4/12):** una lámina de *Poder Aéreo* (aereo.jor.br, dibujo de Guilherme Poggio), titulada «M-5 Dagger · Configurações de ataque naval». Muestra tres configuraciones:
  - **Golf:** 2 tanques en el ala + 1 bomba grande en la panza.
  - **India:** 3 tanques (ala y panza) + 2 bombas chicas entre los tanques. Coincide con la del juego.
  - **Hotel:** 2 tanques en el ala + 1 bomba grande en la panza, o 2 tanques + 2 bombas chicas en tándem en la panza (4 elementos).

  Es una fuente secundaria: no dice de dónde sale cada configuración ni qué días se volaron.

## Los A-4C del 30 de mayo: qué hicieron además de escoltar — 6/12

Pregunta del autor: "¿Los Skyhawks podían hacer otra cosa además de dispararle al buque?". Lo que dicen las fuentes del proyecto:

- **Llevaban bombas.** ¿Cuántas por avión? El PDF del libro y `ARMAMENTO_1982.md` dicen **3 de 250 kg**. El relato del autor (`MISIONES_SUELTAS.md` S-05) dice **4**. ¿Cuál es?
- **Qué atacaron, versión argentina** (PDF): siguieron la estela del Exocet; los dos que llegaron "ven humo, tiran con cañón y sueltan las bombas sobre la cubierta". ¿Una fuente argentina escrita lo confirma tal cual?
- **Qué atacaron, versión británica** (`misiones/PLAN_INVINCIBLE.md`, RNA): los dos que llegaron atacaron la fragata **HMS Avenger** y no le pegaron. El PDF solo dice "el blanco habría sido otro buque". ¿Fue la Avenger?
- **El cañón:** un piloto de A-4C dijo que se le trabaron los cañones "después de dos tiros" (`ARMAMENTO_1982.md`). ¿Qué piloto fue?
- **En el juego (desde el 6/12, aprobado por el autor):** el A-4C de r5 hace una pasada con bombas después del impacto del Exocet. Lleva "3 BOMBAS + 2 TANQUES" (`data/cargas.js` a4c_invincible).
  - ¿Llevaba esos 2 tanques además de las 3 bombas? `ARMAMENTO_1982.md` dice que el A-4B/C tenía 3 pilones, con "3 bombas" para el 30/5.
  - ¿Las bombas eran BR-250 lisas o BRP-250 con paracaídas?

## La pintura del A-4C — 6/12

El autor mandó una referencia (cuatro A-4C vistos desde arriba): franjas anchas **verde oscuro y blanco hueso** arriba, panza y tanques **celestes**. El juego ya pinta así al A-4C (`tools/blender/modelos.py`, `FICHAS['a4c']`). La referencia no es canon, y lo que encontré no la confirma ni la descarta:

- **Verde y blanco hueso:** Jorge Figari (HyperScale, nota de modelismo) dice que los A-4C pasaron a la IV Brigada, en Mendoza, y que ahí se especificó para arriba un camuflaje **verde y blanco hueso**, pensado para la cordillera nevada. https://clubhyper.com/reference/a4cargentineskyhawkjf_1.htm
- **Marrón y gris:** skyhawk.org (artículo sobre el Grupo 5) dice que los A-4C del Grupo 4 iban en **marrón y gris**. http://skyhawk.org/article-unit/argentine-air-force-group-5
- **Arena y marrón:** Piero Di Santis (HyperScale, nota de modelismo) dice que por las fotos malas de la guerra muchos los pintan arena y marrón oscuro, y que ningún A-4C llevó ese esquema en Malvinas. http://hsfeatures.com/features04/a4cppds_1.htm
- **Panza:** no tengo una fuente que diga celeste o gris claro.
- ⚠ Lo de arriba sale de un buscador: no leí las tres páginas enteras.

Preguntas:
- ¿Qué pintura llevaban los A-4C del Grupo 4 en mayo de 1982, y en particular los cuatro del 30 de mayo? ¿Había aviones con esquemas distintos?
- ¿La panza era celeste o gris claro?
- **La forma:** el A-4C tenía radar de origen (AN/APG-53A, `ARMAMENTO_1982.md`). Se suele decir que eso le alarga la nariz respecto del A-4B, pero no lo verifiqué. En el juego tiene la misma forma que el A-4B: ¿cuánto más larga era la nariz, si lo era? ¿Hay otra diferencia que se vea de afuera, por ejemplo una joroba de aviónica?

## Las bengalas de los Canberra — 17/12

Ernesto Rubén Ureta dice en una entrevista que los Canberra usaban **solo chaff** (`TESTIMONIO_URETA.md`, https://www.youtube.com/watch?v=7WGVVCZrKuc). El juego dice otra cosa:
- la carta `chafitas3` (`data/cartas_lee.js`): en los Canberra las bengalas "salían de cartuchos de arranque de motor ya usados";
- `data/tuning.js` (BENGALA) cita a La Nación: "una bengala con paracaídas en cada cartucho del Canberra".

Preguntas:
- ¿Los Canberra llevaron bengalas caseras, o solo chaff?
- ¿Ureta hablaba de todo el conflicto o de un período o una misión?
- En el juego, el ataque al Invincible se hace con A-4C (r5). Si Ureta voló A-4C y no Canberra, lo que dice de los Canberra es de segunda mano. No lo verifiqué.

## El tiempo de armado de la espoleta — 17/12

- **Ureta** (`TESTIMONIO_URETA.md`): el armado tardaba 4 s, los ingenieros lo bajaron a 2 s, y usaban la espoleta con 12 s de retardo.
- **El pie que propuso MARKETING** para el video de las bombas: "la espoleta tenía tres segundos de armado", citando el libro de la Fuerza Aérea, tomo II.

Preguntas:
- ¿Cuánto tardaba en armarse: 4, 3 o 2 s? ¿Para qué espoleta y qué bomba? ¿Antes o después del cambio de los ingenieros?
- Los 12 s de retardo: Ureta lo aclaró. Eran después del impacto, para que pasaran todos los aviones de la escuadrilla antes de que explotaran las bombas. ¿Fue así en todas las misiones, o según el blanco?

## Cuántas bombas llevaba el Dagger — 17/12

- **Ureta** (`TESTIMONIO_URETA.md`): los Dagger podían llevar una sola bomba.
- **El juego** (`data/cargas.js`, pedido del autor del 12/10): configuración INDIA, 3 tanques y 2 bombas de 250 kg.

Preguntas:
- ¿Una o dos bombas? ¿Dependía de la distancia al blanco o del peso de la bomba (250 kg o 500 kg)?
- ¿La configuración INDIA, con 3 tanques, es justamente la que dejaba lugar para una sola bomba?

## Ureta: la suelta del Exocet, el orden del 30/5 y los copos negros — 20/12
Testimonio de Ureta que contó el autor; sin verificar. El detalle está en `docs/historia/TESTIMONIO_URETA.md` (sección del 20/12).
- ¿El Exocet caía apagado y después prendía, con estela de humo blanco?
- ¿El 30/5 pegó primero el Exocet, unos 10 km adelante de los A-4C, y ellos soltaron un par de segundos después?
- ¿Los proyectiles del buque que no pegaban estallaban solos en el aire y dejaban manchas negras?

## A-4 de San Julián: franjas amarillas y el celeste verde (Matías, 20/12)

**Verificado por + INVESTIGACIONES** (argentina.gob.ar/node/371808; esta sesión no leyó la página): las franjas amarillas servían para que la antiaérea propia distinguiera a los aviones argentinos de los enemigos.

El juego hoy:
- Dos de las cuatro variantes del A-4 llevan franjas amarillas (`tools/blender/modelos.py`, `_variantes`).
- La ficha del A-4C dice "Del Grupo 4 de Caza, desde San Julián" (`src/data/planes.js`).
- La panza es `PANZA = '#a6bed2'` (`tools/blender/modelos.py`), un celeste más gris.

**Sin verificar.** Es testimonio de Ureta, que contó Matías el 20/12. Matías confirmó que está en el mismo video, cerca de las 3:20:00 (aproximado, según Matías): https://www.youtube.com/watch?v=7WGVVCZrKuc Ver `TESTIMONIO_URETA.md`, punto 4:
- La franja se agregó después de que el fuego propio derribara a dos aviones argentinos.
- Después los repintaron en un "celeste verde" híbrido, hecho con las pinturas que tenían los vecinos de San Julián.
- San Julián fue declarada ciudad histórica, alrededor de 2022. **Corregido el 25/12:** el título es "Ciudad Heroica", del 22/9/2022 (ver "San Julián: darle importancia").

Referencia que mandó Matías: una maqueta a escala, no una fuente primaria. Camuflaje arena y marrón arriba, panza turquesa ("celeste verde"), tanques de ala y franja en la deriva, escarapela argentina, sin franjas amarillas a la vista.

Segunda referencia de Matías, rotulada por él "sin nada". + INVESTIGACIONES lo lee como el esquema liso, sin franjas y sin celeste verde; Matías no confirmó esa lectura. Es un A-4 exhibido al aire libre, con la foto fechada el 4/6/97 y una ciudad detrás. Parece un museo, pero el lugar no está verificado. Se ve:
- arriba, marrón oscuro u oliva;
- sin franjas amarillas;
- panza y tanques gris azulado claro;
- siluetas de buques bajo la cabina (marcas de misiones);
- un escudo de unidad amarillo y negro en la nariz.

Tercera referencia de Matías, rotulada "amarillo": un A-4 reabasteciéndose en vuelo (la canasta delante de la sonda), con "FUERZA AÉREA ARGENTINA" en la nariz y camuflaje arena y marrón. No se verificó la fecha ni la unidad. No tiene celeste verde. El amarillo de identificación está en:
- los dos tanques de ala, enteros;
- una franja en la deriva, con escarapela;
- el ala, cerca de los pilones.

El juego hoy: el amarillo es solo una franja en las alas, entre el 56 y el 70 % de la envergadura (`tools/blender/modelos.py`, `_variantes`, `AMARILLO_ID`). Los tanques van del color de la panza (`carga.tanque = PANZA`) y la deriva no tiene amarillo.

Cuarta referencia de Matías, sin rótulo. + INVESTIGACIONES la ubica en la etapa del "celeste verde"; Matías no lo confirmó. Es la panza de una maqueta a escala, no una foto de la época:
- toda la panza en un turquesa verdoso fuerte: alas, los dos tanques y los pilones;
- una bomba oliva en el pilón central;
- el camuflaje marrón de arriba apenas asoma en los bordes, con una escarapela y un escudo de unidad cerca de la cola.

Comparado con la primera maqueta, este turquesa es más verde y más saturado. El juego hoy: `PANZA = '#a6bed2'`, un celeste grisáceo.

Quinta referencia de Matías, con su duda: no sabe si la franja iba abajo o arriba de las alas. Es una maqueta a escala con camuflaje verde y marrón. El amarillo cubre la parte de afuera de las alas por arriba, desde las puntas hacia adentro, y hay una franja en la deriva con la bandera.

Sexta referencia de Matías, rotulada "amarillo": una foto que parece de la época, de un A-4 despegando, con camuflaje arena y oscuro. Tiene una franja amarilla en la deriva, con escarapela, y amarillo debajo de los tanques. No se verificó la fecha ni la unidad.

Fuente secundaria (una nota de modelismo, no una fuente primaria; esta sesión no la leyó): https://www.hyperscale.com/2007/features/2004/a4cppds_1.htm. Según + INVESTIGACIONES, dice que en el A-4C las franjas de identificación iban:
- arriba de las alas;
- en la deriva;
- en la cara de afuera de los pilones interiores;
- debajo de los tanques.

Primero se pintaron de amarillo y después se taparon con turquesa, y el amarillo se transparentaba en parte. Eso uniría el "celeste verde" con tapar las franjas amarillas, pero no está confirmado.

Respuesta a la duda de Matías, por ahora: las referencias sugieren las dos cosas a la vez, arriba de las alas, en la deriva y debajo de los tanques. Ninguna fuente primaria lo confirma. El juego hoy: solo la franja en las alas (56–70 % de la envergadura), tanques del color de la panza y deriva sin amarillo.

Preguntas:
- ~~¿De dónde sale la historia de las pinturas de San Julián?~~ Cerrada: la cuenta Ureta (ver arriba).
- ¿Qué A-4 se repintaron, y desde cuándo?
- ¿Cuál era el color real de la panza? (Ver también "La pintura del A-4C — 6/12".)

## San Julián: darle importancia (Matías, 25/12)

**Pedido de Matías, 25/12:** "darle importancia a san julian", y enseguida "ureta dice". Es una idea anotada: no se cambió nada del juego. Faltan las palabras de Ureta y el minuto del video.

**Verificado en fuentes oficiales (leídas el 25/12):**
- El 22/9/2022 la Fuerza Aérea la declaró **"Ciudad Heroica"**, no "ciudad histórica". Fue por la hospitalidad de sus habitantes en 1982. [argentina.gob.ar](https://www.argentina.gob.ar/noticias/el-sello-de-un-vinculo-inquebrantable-puerto-san-julian-fue-declarada-ciudad-heroica-de-la) · [Ámbito](https://www.ambito.com/informacion-general/guerra-malvinas/puerto-san-julian-fue-declarada-ciudad-heroica-la-fuerza-aerea-argentina-n5542406)
- La misma nota oficial llama a los sanjulianenses "la segunda familia" del personal desplegado.
- La Base Aérea Militar San Julián tenía 16 A-4C, 6 Dagger, un Learjet 35 A, dos helicópteros, un radar TPS-44 y una batería de 20 mm. El jefe era el comodoro Carlos A. Maiztegui. [La Fuerza Aérea en Malvinas, cap. 5](https://www.argentina.gob.ar/sites/default/files/2023/10/la-fuerza-aerea-en-malvinas-cap0-5.pdf). También pasaron por ahí escuadrones de A-4B. [Acto del 1/5/2022](https://www.argentina.gob.ar/node/313573)
- El 1/5/1982 a las 15:45 salió de ahí la escuadrilla TORNO: tres Dagger (Dimeglio, Aguirre Faget y Román). Según la Fuerza Aérea, fueron los primeros en localizar, atacar y averiar buques de la flota. [argentina.gob.ar](https://www.argentina.gob.ar/node/423810)
- El aeropuerto lleva el nombre del capitán José Daniel Vázquez, caído en la guerra.

**No encontrado:** ninguna fuente sobre la pintura de los vecinos. Sigue siendo solo testimonio de Ureta.

**El juego hoy:** en `src/`, San Julián aparece una sola vez, en la ficha del A-4C (`src/data/planes.js`). Ninguna salida del libro despega de ahí: son todas de Río Grande o Río Gallegos.

**Ideas, sin aprobar, en el orden que recomienda + INVESTIGACIONES:**
1. Que la salida pendiente "LOS A-4C SOBRE SAN CARLOS" (`src/data/libro_vuelo.js`) despegue de San Julián, con el rótulo de la base. Falta fijar la fecha.
2. Una estampita del álbum para la Ciudad Heroica: el pueblo que recibió a los pilotos.
3. La pintura "celeste verde" en el A-4C, contada como testimonio.
4. A futuro, la salida de TORNO del 1° de mayo.

Preguntas:
- ¿Qué dice Ureta de San Julián, textual, y en qué minuto?
- ¿Qué hicieron los vecinos, en concreto (alojamiento, comida, pintura)?

## La cabina del Super Étendard en mayo de 1982 — 22/12

**Contexto:** el autor quiere un tablero propio para el Super Étendard, "mas digital y tecnologica". Mandó una tabla comparativa sin origen conocido y una foto de cabina que la tabla acredita a "Horacio J. Claria". + INVESTIGACIONES no vio ni la tabla ni la foto: acá se verifican sus afirmaciones, según las pasó DEMO.

**En una línea:** el avión era mixto. Tenía visor HUD, pantalla de radar, navegación inercial y alertador, sobre un tablero lleno de relojes. No era una cabina de pantallas.

Fuentes (todas leídas, salvo que se diga):
- **[SCI]** Mariano Sciaroni, "El 23 de mayo de 1982 y la Segunda Escuadrilla…", revista de la Escuela de Guerra Naval n.º 67 (sitio de la Armada): https://fadara.armada.mil.ar/assets/publicaciones/doc/malvinas-escuadrilla-aviacion-naval-sciaroni20220505115148.pdf. La más fuerte: es sobre los aviones argentinos y cita a sus pilotos.
- **[JOR]** Cap. de Corbeta Gustavo Jordán, "El avión Super Etendard en la guerra de las Falkland", Revista de Marina (Chile), 5/1988: https://revistamarina.cl/revistas/1988/5/jordan.pdf (leída en la copia de archive.org). Cita en su bibliografía el libro de Haynes de 1983.
- **[COM]** COMAERO, "Équipements II" (historia oficial francesa del equipamiento aeronáutico): https://www.irsem.fr/storage/file_manager_files/2025/03/52-carpentier-equipements-ii.pdf
- **[LAR]** Marcelo Larraquy, "La Guerra Invisible", extracto: https://fundacionmalvinas.org/4-de-mayo/. Relato de un periodista, no la voz directa de los pilotos.
- **[BED]** Augusto Bedacarratz, texto propio: https://www.infobae.com/sociedad/2019/05/19/el-piloto-naval-que-hundio-al-sheffield-en-malvinas-los-ingleses-planeaban-atacar-a-los-super-etendard-en-el-continente/
- **[CAP]** Claudio Caputti, "La historia del radar Agave" (foro Interdefensa, 2013; copia de archive.org). Secundaria, sin fuentes citadas.
- **[BAN]** Fotos de cabina de Emmanuel Banon, un Super Étendard **francés** con el Agave original, Landivisiau, unos diez años antes de 2003: https://www.aircraftresourcecenter.com/awa01/501-600/awa523-SuperEtendard-Banon/00.shtm. La cabina argentina puede diferir en detalles.
- **[FFA]** http://www.ffaa.net/aircraft/super-etendard/super-etendard_fr.htm

**1. HUD: CONFIRMADO.**
- Thomson-CSF VE 120, de tubo de rayos catódicos, el primero de ese tipo hecho por Thomson-CSF en Francia [COM].
- Mostraba horizonte, velocidad, altura y rumbo. A pedido del piloto, la información del radar para apuntar [JOR].
- Los pilotos argentinos lo usaron: el entrenamiento en Francia incluía el HUD y el inercial (Ramón Josa, citado por La Nación, 26/8/2026).
- El 4 de mayo "el visor" marcaba las millas al blanco, y al enganchar mostraba el buque con una letra **A**, de *accroché* [LAR].
- El color no figura en ninguna fuente leída. No se encontró un dibujo de la simbología de 1982.

**2. Radar Agave: CONFIRMADO.**
- **Pantalla:** redonda, a la derecha del tablero, al lado del HUD [BAN]; tubo de 10 cm [CAP]. Color del trazo: no encontrado (en las fotos está apagada).
- **Qué dibujaba:** ecos, sin nombres. "Tres ecos, uno grande al medio, y dos chicos" (Barraza, 25 de mayo, La Nación). El avión no podía saber qué buque era: eso lo aportaba el Neptune [BED].
- **Modos:** búsqueda aire-aire, búsqueda aire-superficie, designación para el misil, seguimiento automático, telemetría y mapa del terreno [JOR].
- **Barrido:** 70° a cada lado. Escalas de 5 a 80 millas [JOR].
- **Imagen congelada:** podía dejar de emitir y conservar la imagen [CAP]; la usaron el 4 de mayo [JOR].
- **Alcance** (punto 1 de "EL RADAR AGAVE"): un destructor, del orden de **45 millas** (83 km); un patrullero, 25; un avión, de 10 a 16 [JOR]. Volando a 300–600 m, de 50 a 55 km contra un buque grande o mediano [CAP]. El `ALCANCE_KM: 90` del juego queda cerca del máximo.
- **El 4 de mayo** (punto 2): emitieron dos veces; la primera no dio ecos. Esa primera duró **5 segundos** [BED]; 3 según [CAP]. **Las alturas no coinciden:** 2.500 pies y después debajo de un techo de nubes de 600 pies [LAR]; 1.000 y 500 pies, estimadas [JOR]. El 23 de mayo, 2.500 pies en la primera de tres [SCI].

**3. Navegación inercial: CONFIRMADO.**
- **Fabricante:** SAGEM, con licencia de la norteamericana Kearfott [COM]. La tabla acierta. Modelo exacto: no encontrado.
- **Error:** 1,2 millas por hora de vuelo. Alinearlo en tierra llevaba 8 minutos como mínimo [JOR].
- **Qué cargaban:** la latitud y longitud que dictó el Neptune por radio, de corrido [LAR], se cargó en el inercial de los dos aviones [JOR].
- **Cómo llegaba el blanco al Exocet:** el radar enganchaba el eco y el inercial le pasaba datos al misil. La designación tardaba **36 segundos** [JOR]. [CAP] dice otra cosa: datos cargados a mano y no menos de un minuto y medio. Sin resolver.
- **Teclado o perillas, y qué leía el piloto:** no encontrado. Solo consta una "pantalla de navegación" Crouzet tipo 97 [JOR, que escribe "Creusot"].

**4. Alertador radar (RWR): CONFIRMADO en los aviones argentinos en 1982.**
- Thomson-CSF **BF**; ellos lo llamaban MAE. Sonó en los dos aviones el 23 de mayo. "Tuvimos una señal MAE en proa, en los dos aviones simultáneamente" (Agotegaray) [SCI].
- **Qué daba:** solo distinguía un radar de búsqueda de uno de control de tiro, sin analizar la señal [SCI]. Indicaba al menos una dirección ("en proa") y había una **luz de alarma** (Cabanillas, que lo escuchó por radio) [SCI].
- También detectó a los buques el 4 y el 25 de mayo [JOR].
- **Daba falsas alarmas:** las dos del 23 de mayo; una pudo ser el radar de un Hércules propio [SCI].
- Dónde estaba el indicador en el tablero y qué sonido hacía: no encontrado.

**4 bis. Chaff y bengalas: NO ENCONTRADO para los argentinos en 1982.**
- Ninguna fuente leída los menciona a bordo. No prueba que no los tuvieran.
- Lo francés: el contenedor DB-3141 se vio "en los modelos franceses" [JOR], y los lanzadores Alkan 5081 son del estándar 4, que la aviación naval francesa recibió desde octubre de 2000 [FFA].

**5. Relojes: CONFIRMADO, la mayoría.** Se leen en [BAN]: horizonte de bola grande al centro, horizonte de reserva, velocidad, altímetro, vueltas y tobera del motor, presión hidráulica, radioaltímetro, consumo y cantidad de combustible. Digitales, solo los números de las radios (VHF y VOR/ILS). Debajo del HUD hay una fila de botones de modo (se leen AS, AA, INT, FUS, EXT).

**6. La columna del A-4:**
- **Sin radar en el B y el Q:** confirmado para el Q (http://malvinasguerraaerea.blogspot.com/2016/11/los-4q-skyhawk-del-grupo-aereo.html). Para el B, ya estaba en ARMAMENTO_1982.md §6.
- **Radar del C "fuera de uso":** a medias. Llegaron con el AN/APG-53A; servía en solo 6 de los 25 comprados (https://www.hyperscale.com/features/2001/a4cpc_1.htm, modelismo), y los técnicos lo mantuvieron mientras pudieron (el blog de arriba). Cuántos andaban en mayo de 1982: no encontrado.
- **Sin RWR:** confirmado para el B (Carballo, ARMAMENTO_1982.md §6). En el Q no figura en la lista de equipos, pero ninguna fuente dice que no lo tuviera. La Armada empezó en 1978 un lanzador de chaff para el Q y lo canceló (el mismo blog).
- **Tipo de mira:** no encontrado.

**Lo que hoy el juego muestra distinto** (para decidir, sin cambiar nada):
- El radar del Super Étendard le pone nombre a cada cosa, misiles incluidos (`src/render/radarSE.js`). El Agave mostraba ecos sin nombre. Lo pidió el autor.
- El Super Étendard no tiene un alertador propio. La regla "sin RWR, el aviso es humano" (SPEC_MODO_PASADA.md) vale para el A-4, no para él.
- Lleva chafitas y bengalas como los demás: sin fuente para 1982.
- El radar se prende desde los 22 m (`ALT_MIN`); los relatos hablan de entre 150 y 760 m.

**Falta:** el color de la pantalla y del HUD, la simbología, el indicador del BF y el panel del inercial. Una foto de una cabina argentina encendida, o un piloto o mecánico de la Escuadrilla, lo resolvería.

**Decisión del autor:** pendiente.

## Las batallas en tierra — 25/12/2026
Lo encontrado y las fuentes: [BATALLAS_TIERRA.md](BATALLAS_TIERRA.md). Queda por confirmar:
- **¿Hubo algún combate en tierra el 24 de mayo?** No apareció en lo leído.
- **Puerto San Carlos, 21 de mayo:** ¿cuántos hombres sumaban las "dos compañías británicas", y de qué unidad eran?
- **La sección Gato (Altura 234):** ¿se replegó entera o hubo capturados? La página del Ejército y el relato de su jefe en un blog no coinciden.
- **Darwin:** ¿cuántos argentinos combatieron de verdad en la línea? Las cifras van de 643 a 1.600 según la fuente y a quién cuentan.
- **La instrucción de los soldados de esos combates** (clase 62 o 63): las páginas leídas no la dicen.

**Decisión del autor:** pendiente.

## La base de donde se despega en LAS ISLAS — 25/12/2026
Lo que se ve alrededor de la pista es ambientación: nada de esto se verificó todavía. Queda por confirmar:
- **Aviones de combate en la BAM Malvinas:** en el juego un A-4 despega de Puerto Argentino. Es una licencia del modo, igual que antes.
- **La terminal y la torre:** la forma, los colores y de qué lado de la pista estaban en 1982.
- **La antiaérea junto a la pista:** ¿había montajes dobles de 20 mm ahí, y dónde?
- **Los vehículos:** qué camiones, cisternas y jeeps usaba la base.
- **Helicópteros UH-1H** estacionados al lado de la pista.
- **La ropa** de los mecánicos y del señalero.

**Decisión del autor:** pendiente.

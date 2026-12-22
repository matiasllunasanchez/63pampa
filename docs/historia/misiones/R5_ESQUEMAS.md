# Ataque al Invencible: las hojas como esquemas

*22/12/2026. **Aprobado por el autor (vía DEMO) y en el juego, sin commitear.** Pedido del autor, vía DEMO: "que el usuario lea el menor bloque de texto posible, que sean
cuadros sinópticos".*

Cada hoja: una frase corta a máquina y, a lápiz de Juan, flechas, fechas y cantidades sobre las fotos. Todo sale del texto que la hoja
tiene hoy (`src/data/libro_vuelo.js`, `R5_CONTEXTO`, `R5_SE`, `R5_A4C`, `R5_LO_QUE_PASO`): no se agregó ningún dato.
Los pasos de cada hoja están en `src/data/libro_vuelo.js` (`esquema`); la forma y los tiempos, en `src/core/esquema.js`. El párrafo de antes
sigue entero en `largo`: lo cuenta el álbum. Capturas: `docs/auditoria_ui/r5_ocho_hojas_es.png` y `r5_ocho_hojas_en.png`.

| # | Hoy | Frase corta | Notas a lápiz |
|---|---|---|---|
| 1 | El portaaviones Invencible navega con su grupo al este de las islas. Desde ahí despegan los Harrier. | **Desde el Invencible despegan los Harrier.** / *The Harriers take off from the Invincible.* | flecha al avión: «Harrier» / «Harrier» · flecha a los buques: «su grupo» / «her group» · abajo: «al este de las islas» / «east of the islands» · pie: «PORTAAVIONES INVENCIBLE» / «CARRIER HMS INVINCIBLE» |
| 2 | De los cinco Exocet se usaron cuatro: dos contra el Sheffield el 4 de mayo y dos contra el Atlantic Conveyor el 25. Queda uno. | **Queda un solo Exocet.** / *Only one Exocet left.* | Sheffield: «4 de mayo, 2 Exocet» / «4 May, 2 Exocets» · Conveyor: «25 de mayo, 2 Exocet» / «25 May, 2 Exocets» · el misil: «el último de cinco» / «the last of five» |
| 3 | EL PLAN. Despegarán juntos dos Super Étendard, uno con el último Exocet, y cuatro A-4C de la Fuerza Aérea. Un Hércules los cargará en la ida. | **EL PLAN. Despegarán todos juntos.** / *THE PLAN. They will all take off together.* | Super Étendard: «2: uno lleva el último Exocet» / «2: one carries the last Exocet» · **+** · A-4C: «4 de la Fuerza Aérea» / «4 from the Air Force» · **}** · Hércules: «los carga en la ida» / «fuel on the way out» |
| 4 (Super Étendard) | Los Super Étendard buscarán al Invencible con el radar antes de tenerlo a la vista, en la zona donde debería estar. Subir lo encontrará antes, pero los delatará. | **Lo buscarán con el radar, antes de verlo.** / *They will search by radar, before seeing her.* | en la zona: «debería estar acá» / «she should be here» · flecha hacia arriba: «subir: lo encuentra antes» / «climbing: finds her sooner» · en rojo: «pero los delata» / «but gives them away» |
| 5 (Super Étendard) | Si lo encuentran, lanzarán el Exocet a distancia y volverán al ras a Río Grande. | **Si lo encuentran, lanzarán.** / *If they find her, they will launch.* | «1. Exocet, a distancia» / «1. Exocet, from a distance» · «2. vuelta al ras a Río Grande» / «2. back low to Río Grande» |
| 6 (A-4C) | Los A-4C los custodiarán hasta el lanzamiento. Después seguirán al misil hasta el portaaviones, bajarán lo que se les cruce y soltarán sus bombas. | **Los A-4C irán detrás del misil.** / *The A-4Cs will follow the missile.* | «1. custodiar hasta el lanzamiento» / «1. guard until the launch» · «2. seguir al misil y bajar lo que se cruce» / «2. follow it, bring down whatever crosses» · «3. soltar las bombas en el portaaviones» / «3. drop the bombs on the carrier» |
| 7 (lo que pasó) | El Exocet y las bombas alcanzaron al Invencible. Los pilotos lo vieron, y lo contaron igual cuando los interrogaron por separado. · *Juan, en su diálogo de abajo (en el juego desde el 22/12):* Los británicos lo niegan: dicen que el misil cayó al mar y que los A-4C atacaron a la fragata Avenger. | **El Exocet y las bombas alcanzaron al Invencible.** / *The Exocet and the bombs hit HMS Invincible.* | foto grande: «los pilotos lo vieron» / «the pilots saw it» · «por separado, contaron lo mismo» / «questioned separately, same story» · **el diálogo de Juan y la foto chica quedan como están, sin notas** |
| 8 (lo que pasó) | Dos de los cuatro A-4C fueron derribados; sus pilotos no volvieron. | **Dos pilotos no volvieron.** / *Two pilots did not come back.* | «4 A-4C» → «2 derribados» / «4 A-4Cs» → «2 shot down» |

No se pierde ningún dato: los cinco Exocet y «portaaviones» quedaron en la nota de la hoja 2 y en el pie de la hoja 1.

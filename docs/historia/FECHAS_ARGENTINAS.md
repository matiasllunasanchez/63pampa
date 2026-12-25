# El juego y las fechas argentinas — PROPUESTA (25/12/2026)

Pedido del autor (vía DEMO): que el juego reaccione a las fechas patrias, a Navidad, a Año Nuevo y otras.

**Decidido por el autor (25/12, vía DEMO):** un solo mensaje, apenas se entra al menú principal, solo diálogo o chiste.
No hay frases antes de volar ni después de perder.

**Estado (25/12):** en `dev` desde el 25/12, con el OK del autor. Los textos y las fechas viven en `src/data/fechas.js`.
- **Prendidas y aprobadas por el autor (25/12, «Sí, van», vía DEMO):** Fin de año (31/12), Año Nuevo (1 al 3/1) y Reyes (6/1).
- **Prendidas a prueba (25/12, el autor vía DEMO: «pone el 2 de abril tambien y varios dias patrios»):** 2/4, 25/5, 20/6, 9/7 y 17/8.
  Cuáles son «varios» lo interpretó DEMO.
- **La del 9/7 es del Turco: falta la revisión tucumana antes de que salga en una versión.**
- **Apagadas:** todas las demás, hasta que el autor apruebe cada frase.
- Las del Turco, además, las tiene que revisar alguien de Tucumán.

## Cómo funciona
- Una frase por fecha, con la cara de quien la dice, abajo a la derecha del menú.
- Sale una vez por día. Se va sola a los 7 segundos o con cualquier botón, y nunca traba el menú.
- Si está abierta la bienvenida de Juan o el aviso del tutorial, espera a que se cierren.
- Si dos fechas coinciden, manda la de memoria; después, el silencio; al final, los ñoquis del 29.
- La fecha sale del reloj de la máquina, así que anda sin internet.
- Para ver una fecha sin cambiar el reloj, también las apagadas: `npm run full-demo -- --fecha=2027-01-01`.

## Reglas
- **Días de memoria:** ningún chiste, tampoco el de otra fecha que coincida.
- Sin controles, sin humor sobre muertos ni sobre los ingleses.
- **25 de mayo:** en la campaña, la misión «Pastelitos» es la muerte del Vasco. Por eso la frase no
  menciona pastelitos ni la dice él.

## Cálidas

| Fecha | Qué es | Cuándo | Quién | Frase | Estado |
|---|---|---|---|---|---|
| 31/12 | Fin de año | Fija | Gitano | Último vuelo del año. Que sea el más bajito. | Prendida |
| 1/1 al 3/1 | Año Nuevo (feriado el 1) | Fija | Pichón | Feliz año. Todavía no rompimos nada. | Prendida |
| 6/1 | Reyes | Fija | Pichón | Dejé agua para los camellos. Se la tomó el Turco. | Prendida |
| Lunes y martes | Carnaval (feriado) | Se calcula | Gitano | Carnaval. Al que vuelva seco no le creo que voló bajo. | Apagada |
| Domingo | Pascua | Se calcula | Pichón | Escondí un huevo en el hangar. No me acuerdo dónde. | Apagada |
| 25/5 | Revolución de Mayo (feriado) | Fija | Gitano | ¡Viva la Patria! Hay locro. El último lava la olla. | Prendida |
| 20/6 | Día de la Bandera (feriado) | Fija | Puma | Hoy la bandera va adelante. Nosotros, atrás. | Prendida |
| 9/7 | Independencia (feriado) | Fija | Turco | La independencia ha sido en Tucumán, vago. De nada. | Prendida a prueba; falta Tucumán |
| 20/7 | Día del Amigo | Fija | Gitano | Feliz día del amigo. Hoy te cubro gratis. | Apagada |
| 17/8 | San Martín (feriado) | Ver abajo | Puma | San Martín cruzó los Andes. Vos cruzá el mar. | Prendida |
| 21/9 | Primavera | Fija | Pichón | Primavera. Traje el mantel, por las dudas. | Apagada |
| 3.er domingo de octubre | Día de la Madre | Se calcula | Norma | ¿Llamaste a tu mamá? Dale, yo te espero. | Apagada |
| 10/11 | Día de la Tradición | Fija | Turco | El mate se ceba, no se discute. | Falta Tucumán |
| 8/12 | Inmaculada Concepción (feriado); se arma el arbolito | Fija | Turco | He armao el arbolito con tuerca'. No toqués ninguna. | Falta Tucumán |
| 24 y 25/12 | Navidad (feriado el 25) | Fija | Vasco | Feliz Navidad. … Comé algo. | Apagada |
| 28/12 | Día de los Inocentes | Fija | Pichón | Le saqué las alas a tu avión. Que la inocencia te valga. | Apagada |
| 29 de cada mes | Los ñoquis | Fija | Gitano | Es 29: ñoquis. Y un billete abajo del plato. | Apagada |

**Guardada para Año Nuevo, si pasa la revisión tucumana.** Turco: «Feliz año, vago. El avión ha arrancao mejor que vo.»

## De memoria: tono sobrio

En el mismo lugar que las otras, pero la dice Juan, a lápiz y en su papel. Sin otros personajes y sin
chiste. **Está prendida solo la del 2/4**, que además lleva una cinta celeste y blanca, quieta. Las otras siete están apagadas.

| Fecha | Nota de Juan | Fuente |
|---|---|---|
| 2/4 (feriado) | 2 de abril. Hoy recordamos a los caídos y a los veteranos de Malvinas. | Ley 27.399 (la fecha) |
| 1/5 (feriado, por el Día del Trabajador) | 1 de mayo de 1982. La Fuerza Aérea Argentina entró en combate por primera vez. | [Presidencia](https://www.argentina.gob.ar/fuerzaaerea/hitos-de-malvinas-linea-de-tiempo) |
| 2/5 | 2 de mayo de 1982. Hundieron al crucero General Belgrano. Murieron 323 tripulantes. | [Armada](https://www.argentina.gob.ar/armada/efemerides-navales/mayo); decreto 745/98 |
| 4/5 | Día de la Aviación Naval. Recuerda el ataque al Sheffield, en 1982. | [Armada](https://www.argentina.gob.ar/armada/efemerides-navales/mayo) |
| 10/5 | 10 de mayo de 1982. Hundieron al transporte Isla de los Estados. | [Armada](https://www.argentina.gob.ar/armada/efemerides-navales/mayo) |
| 21/5 | 21 de mayo de 1982. Un Aermacchi de la Armada atacó a la fragata Argonaut. | [Armada](https://www.argentina.gob.ar/armada/efemerides-navales/mayo) |
| 10/6 | En 1829 se creó la Comandancia de Malvinas. Por eso hoy se afirman los derechos argentinos. | [Ley 20.561](https://www.argentina.gob.ar/normativa/nacional/ley-20561-231251/texto); [Cancillería](https://cancilleria.gob.ar/es/destacados/10-de-junio-dia-de-la-afirmacion-de-los-derechos-argentinos-sobre-las-islas-malvinas-0) |
| 14/6 | 14 de junio de 1982. Terminó la guerra. | **Falta la fuente oficial** |

## Feriados sin frase, a propósito
- **24/3, Día de la Memoria:** recuerda a las víctimas de la dictadura que gobernaba en 1982. No va con un
  personaje militar ni con humor. Propongo silencio: ese día tampoco sale otra frase.
- **Viernes Santo:** silencio.
- **17/6 (Güemes), 12/10 y 20/11 (Soberanía):** no encontré una frase que sume. Quedan libres.

## Cómo se calculan
**Regla oficial:** la [Ley 27.399](https://www.argentina.gob.ar/normativa/nacional/ley-27399-281835/texto) define
los feriados.
- **No se mueven:** 1/1, Carnaval, 24/3, Viernes Santo, 2/4, 1/5, 25/5, 20/6, 9/7, 8/12 y 25/12.
- **Se trasladan:** 17/6, 17/8, 12/10 y 20/11. Martes y miércoles pasan al lunes anterior; jueves y viernes, al
  lunes siguiente (art. 6).
- **Si caen sábado o domingo:** pueden pasar al viernes anterior o al lunes siguiente, según decida la Jefatura
  de Gabinete ([decreto 614/2025](https://www.argentina.gob.ar/normativa/nacional/norma-416911/texto)). Eso **no
  se puede calcular sin internet**.

**Propuesta:** usar siempre la fecha histórica (San Martín, el 17/8) y no el día del asueto. Así no hace falta
calcular traslados.

**Lo único que se calcula:** Pascua, con el algoritmo gregoriano. Carnaval es 48 y 47 días antes; Viernes Santo,
2 días antes. El Día de la Madre es el tercer domingo de octubre.

| Año | Carnaval | Viernes Santo | Pascua | Día de la Madre |
|---|---|---|---|---|
| 2027 | 8/2 y 9/2 | 26/3 | 28/3 | 17/10 |
| 2028 | 28/2 y 29/2 | 14/4 | 16/4 | 15/10 |
| 2029 | 12/2 y 13/2 | 30/3 | 1/4 | 21/10 |
| 2030 | 4/3 y 5/3 | 19/4 | 21/4 | 20/10 |
| 2031 | 24/2 y 25/2 | 11/4 | 13/4 | 19/10 |
| 2032 | 9/2 y 10/2 | 26/3 | 28/3 | 17/10 |

Calculado por nosotros. Las de Carnaval 2027 (8 y 9/2) coinciden con lo que publicaron los medios.

## Preguntas para el autor
1. ¿Qué otras frases van?
2. Fechas de la guerra: ¿las ocho notas de Juan, o solo el 2/4, el 2/5 y el 14/6?

## Sin confirmar
- **Sin fuente oficial leída:** Reyes, Día del Amigo, primavera, Día de la Madre, Tradición, Inocentes y los
  ñoquis del 29. Son costumbres conocidas; no las busqué.
- **10/8, Día de la Fuerza Aérea:** no encontré la fuente, así que no está en la tabla.
- **2/4:** falta copiar el nombre legal completo de la fecha.

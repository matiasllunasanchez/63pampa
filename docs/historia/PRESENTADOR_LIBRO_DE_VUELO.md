# Juan, el que dibuja el mapa del libro de vuelo (18/12, aprobado el 19/12)

Pedido del autor (vía DEMO): un personaje cuenta un poco cómo empieza cada misión, antes de arrancarla,
sobre el mapa en papel. El autor eligió a **Juan**, un inventor de hoy. (Los tres candidatos
anteriores —oficial de operaciones, Cóndor y mecánico— quedaron descartados.)

**Estado: los seis textos en español están APROBADOS por el autor («sí a todo», 19/12, vía DEMO).** El inglés es
traducción de esos textos. Los instala LIBRO DE VUELO.

## Quién es
- Habla **desde hoy** y mira para atrás. Dibuja el mapa; las notas a mano son su letra.
- Es **inventor mecánico**, con delantal de cuero. (Corregido el 19/12: antes decía «personaje inventado».)
- Es un **homenaje del autor**: solo su imagen, haciendo lo característico de él: contar historia,
  inventar, coleccionar miniaturas (aviones y tanques de varias guerras) y armar trenes. **Nada de su vida personal** en ningún texto (el autor, 19/12).
- No estuvo en la guerra ni es veterano, y los textos no lo insinúan.
- Retrato elegido por el autor: `assets/portraits/juan.png`, con sus 16 gestos. Con miniaturas en la
  mano se probó y el autor lo descartó (19/12). Está descripto en `assets/source/retratos/pixel/bases/BASES.md`.
- Voz simple y cálida, de vos. Cuando algo no se sabe, lo dice.
- Va **antes** de las tarjetas de contexto, que quedan como están. Da la fecha, qué pasaba y dónde. El
  plan, las armas y el resultado los cuentan las tarjetas.
- Forma: diálogo como el de los pilotos, con retrato y líneas.

## Los textos
Los datos salen de `src/data/libro_vuelo.js` (encabezado, ficha y tarjetas de cada salida) y del mapa
(`docs/proyecto/mapa_hitos/prototipo/`). No los contrasté de nuevo con las fuentes originales que citan.

**Orden del mapa:** costa → base (borde oeste) → ruta → blanco → notas, como en `mock_papel.html`.

### r6 · Rescate al Belgrano
| | Juan | Qué muestra el mapa | De dónde sale |
|---|---|---|---|
| 1 | 3 de mayo de 1982. El día anterior habían hundido al crucero General Belgrano. | La costa y la fecha | Encabezado de r6 |
| 2 | Fue más al sur que las islas. No me entró en la hoja, así que te anoté las coordenadas. | 55°24'S 61°32'O, con la flecha hacia abajo | r6 `busqueda`; `puntos.py` |
| 3 | Esta línea es el Neptune que salió a buscar a los náufragos. | «Río Grande» y la ruta, que sale de la hoja | Encabezado y ficha de r6 |

### r1 · Ataque HMS Sheffield
| | Juan | Qué muestra el mapa | De dónde sale |
|---|---|---|---|
| 1 | 4 de mayo de 1982. Dos aviones de la Armada salieron de Río Grande a buscar a la flota británica. | La costa, la fecha y «Río Grande» | Ficha de r1 |
| 2 | La cruz es la cita con el Hércules. En realidad fue más al oeste: la dibujé en el borde para que entrara. | La ruta hasta la cruz «Hércules» | Encabezado de r1; nota de `armar_laminas.py` (50°30'S 65°30'O) |
| 3 | Y más o menos acá, al sudeste de Puerto Argentino, estaba el Sheffield. | El resto de la ruta y el punto ≈52°45'S 57°15'O | `armar_laminas.py`, que cita naval-history.net |

### r2 · Ataque HMS Glasgow
| | Juan | Qué muestra el mapa | De dónde sale |
|---|---|---|---|
| 1 | 12 de mayo de 1982. Esta vez salieron de Río Gallegos: ocho Skyhawk, en dos escuadrillas. | La costa, la fecha y «Río Gallegos» | Encabezado de r2; `R2_LO_QUE_PASO` |
| 2 | Iban contra dos buques británicos. | La ruta | Encabezado de r2 |
| 3 | Acá me quedó un signo de pregunta. Dónde estaban esos buques, todavía no lo sé seguro. | La zona «?» | PREGUNTAS_HISTORICAS.md, «La Glasgow (r2)» |

### r3 · Ataque HMS Ardent
| | Juan | Qué muestra el mapa | De dónde sale |
|---|---|---|---|
| 1 | 21 de mayo de 1982. Ese día los británicos desembarcaron en San Carlos, en esta bahía. | La costa, la fecha y la bahía San Carlos | `R3_CONTEXTO`, `R4_CONTEXTO`; `puntos.py` |
| 2 | Desde Río Grande salieron tres aviones de la Armada. | «Río Grande» y la ruta | Encabezado y ficha de r3 |
| 3 | El círculo marca la zona adonde fueron. Es aproximado. | El círculo «zona aprox.» | r3 `despegue.rumbo`; `puntos.py` |

### r5 · Ataque al Invencible
| | Juan | Qué muestra el mapa | De dónde sale |
|---|---|---|---|
| 1 | 30 de mayo de 1982. La Armada y la Fuerza Aérea salieron juntas de Río Grande. | La costa, la fecha y «Río Grande» | Ficha de r5 y `R5_CONTEXTO` |
| 2 | Iban a buscar a un portaaviones, el Invencible, al este de las islas. | La ruta hacia el este | `R5_CONTEXTO` |
| 3 | Acá va otro signo de pregunta: la posición exacta se discute. | La zona «?» | Nota del mapa; PREGUNTAS_HISTORICAS.md, «Las láminas» |
| 4 | Y lo que pasó ese día, también: cada lado lo cuenta distinto. | El «?» queda fijo | `R5_LO_QUE_PASO` |

### r4 · Ataque HMS Plymouth
| | Juan | Qué muestra el mapa | De dónde sale |
|---|---|---|---|
| 1 | 8 de junio de 1982. Los británicos llevaban más de dos semanas en las islas. | La costa y la fecha | `R4_CONTEXTO` (desembarco del 21 de mayo: 18 días) |
| 2 | De Río Grande salieron seis Dagger. Iban para Bahía Agradable, por acá. | «Río Grande» y una marca en Bahía Agradable | Encabezado y ficha de r4 |
| 3 | Pero mirá dónde termina la línea: en el estrecho. | La ruta y el círculo en el estrecho de San Carlos | Encabezado de r4; `puntos.py` |

## Para LIBRO DE VUELO
- **La caja (18/12):** Juan habla en la caja de diálogo de los pilotos, debajo del mapa, de a una línea.
  Cada línea, hasta unos 120 caracteres. Todas entran.
- **Sincronía:** cada línea lleva lo que se dibuja con ella: `intro: [{ ver: [...], es, en }]` en
  `src/data/libro_mapa.js`.
- **r4:** Bahía Agradable quedó en 51,745°S 58,165°O, según Wikipedia en español (lo buscó LIBRO DE VUELO).
- **Rutas:** son dibujos a mano, no recorridos documentados. Juan no dice que sean exactas.

## Preguntas para el autor
1. ~~El nombre~~ Juan, elegido por el autor (18/12).
2. ~~¿Juan es alguien real?~~ Resuelto el 19/12: es un homenaje del autor.
3. ~~r5, línea 4~~ Queda (aprobada el 19/12).

Datos sin confirmar:
4. **r6:** que el Neptune saliera de Río Grande. Juan no lo dice y el mapa lo escribe con «?».
5. **r2:** dónde estaban los buques. Por eso va el «?».
6. **r1:** la tarjeta dice que la flota estaba «al este de las islas» y el punto del mapa cae al sudeste de
   Puerto Argentino. ¿Emparejamos la tarjeta?

## El inglés
Los nombres de lugares quedan en español.

**r6**
1. 3 May 1982. The day before, the cruiser General Belgrano had been sunk.
2. It was farther south than the islands. It didn't fit on the page, so I wrote down the coordinates for you.
3. This line is the Neptune that went out to look for the survivors.

**r1**
1. 4 May 1982. Two Navy planes left Río Grande to look for the British fleet.
2. The cross is where they met the Hércules. It was really farther west: I drew it at the edge so it would fit.
3. And more or less here, southeast of Puerto Argentino, was the Sheffield.

**r2**
1. 12 May 1982. This time they left from Río Gallegos: eight Skyhawks, in two flights.
2. They were going after two British ships.
3. I was left with a question mark here. Where those ships were, I still don't know for sure.

**r3**
1. 21 May 1982. That day the British landed at San Carlos, in this bay.
2. Three Navy planes left from Río Grande.
3. The circle marks the area they went to. It's approximate.

**r5**
1. 30 May 1982. The Navy and the Air Force left Río Grande together.
2. They were going to look for an aircraft carrier, the Invincible, east of the islands.
3. Here goes another question mark: the exact position is disputed.
4. And so is what happened that day: each side tells it differently.

**r4**
1. 8 June 1982. The British had been on the islands for more than two weeks.
2. Six Daggers left Río Grande. They were heading for Bahía Agradable, around here.
3. But look where the line ends: in the strait.

**Notas del mapa:** las que ya están en `libro_mapa.js` quedan, salvo la de r3: «alternate target: San Carlos
Water» pasa a «alternate target: Bahía San Carlos».

## Arreglos de las tarjetas (aprobados el 19/12)
En `src/data/libro_vuelo.js` y `src/data/en/misiones.js`. Solo suavizan lo que no está confirmado.

| Dónde | Antes | Después | Inglés |
|---|---|---|---|
| r4, EL PLAN | con tres tanques y dos bombas de 250 kg cada uno | con tres tanques y sus bombas | with three tanks and their bombs |
| r6, NUESTRO PLAN | saldrán de Río Grande a buscar | saldrán a buscar | will head out to search |
| r6, descripción | sale de Río Grande a buscar | sale a buscar | takes off to search |
| r6, LO QUE PASÓ | volvió a Río Grande casi sin combustible | volvió a la base casi sin combustible | returned to base almost out of fuel |

**El Neptune y Río Grande (19/12):** la página de la Armada (argentina.gob.ar/armada/crucero-ara-general-belgrano)
dice que la escuadrilla desplegó sus Neptune «desde Río Grande», pero no nombra la base a la que volvió cada
avión. El PDF del autor pone «Río Grande» en el encabezado de la misión, sin precisar el aterrizaje. Falta leer el
Boletín del Centro Naval 829, de Pérez Roca, mismo apellido que el comandante del 2-P-111: el sitio no abrió.

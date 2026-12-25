# Licencias y realidad

> **Al 25/12/2026** (versión 0.37.0, rama `dev`). «Licencias» quiere decir libertades que el juego se toma por ser un juego, no licencias de software.

Cuatro listas:

| Lista | Id | Qué es |
|---|---|---|
| [Licencias](#licencias) | `L-…` | El juego cambia algo **y quedó escrito que fue una decisión** |
| [Diferencias](#diferencias-sin-decisión-clara) | `D-…` | El juego difiere de lo registrado, pero **no está claro si fue elegido**. Falta que Matías diga «es licencia» o «se corrige» |
| [Lo real](#lo-real-que-se-respeta) | `R-…` | Lo que el juego toma de la historia, con el documento que lo respalda |
| [Por confirmar](#por-confirmar) | `C-…` | Dudas abiertas. **No contarlas como hecho** |

**Cómo leer «respaldo».** El enlace lleva al documento del repo donde está el dato, y ahí está la fuente de afuera. Que algo esté en `R` quiere decir que el repo lo registra con respaldo, no que se haya vuelto a comprobar el 25/12.

**La regla cuando las fuentes chocan:** el juego afirma la versión argentina y acá se menciona la británica.

### Qué actualizar y cuándo

| Si cambia… | Tocá… |
|---|---|
| Una mecánica, un arma o un avión (`src/data/`) | la fila que nombra ese archivo |
| Una duda de [PREGUNTAS_HISTORICAS][PH] se resuelve | pasá la fila de `C` a `R` o a `L` |
| Matías decide sobre una `D` | pasala a `L` (con la fecha) o borrala si se corrigió |
| Se abre otra salida del libro | la sección de misiones |

Los ids no se reusan ni se renumeran: si una fila muere, su número queda libre.

---

## Licencias

### Aviones y vuelo

| Id | Qué hace el juego | Cómo era | Por qué | Dónde está |
|---|---|---|---|---|
| **L-AV-01** | El A-4B acelera con «poscombustión» | Su motor J65 no tenía poscombustión ([PH], «POSCOMBUSTIÓN») | Decisión del autor del 30/9: «fue elegido» | textos del turbo; [plane.js](../../src/render/plane.js) |
| **L-AV-02** | Freno en «cobra»: la trompa sube hasta pasar la vertical | Un A-4B o un Dagger no podían hacerla ([PH], «LA COBRA») | 4/10: «el juego manda» | [moves.js](../../src/data/moves.js) |
| **L-AV-03** | Piruetas acrobáticas para esquivar (volteretas, toneles, giros) | Los A-4B/C de 1982 eran viejos y pesados: el propio plan pide anotarlo como licencia ([PH], «LA VOLTERETA») | Es la forma de defenderse del jugador | [moves.js](../../src/data/moves.js), [PIRUETAS](../sistemas/PIRUETAS.md) |
| **L-AV-04** | El cono de vapor y los efectos supersónicos valen para todos los aviones | El A-4 real tenía un tope de Mach 0,91 ([PLAN_TRANSONICO][TR]) | Licencia asumida por el autor el 18/8 | [state.js](../../src/core/state.js), [transonico_nuevo.js](../../src/render/transonico_nuevo.js) |
| **L-AV-05** | Dagger y Mirage tienen un tope de velocidad propio con la poscombustión entera | El número no sale de una ficha | «Licencia del juego», en el comentario | [perfiles.js](../../src/data/perfiles.js) |
| **L-AV-06** | Las alturas están comprimidas unas 10 veces | La suelta real de la MK-17 pedía 150–200 m; en el juego la banda es de 8–18 m ([PH], «EL CRUCERO ALTO») | Que todo entre en pantalla y se juegue | [tuning.js](../../src/data/tuning.js), [blanco.js](../../src/data/blanco.js) |
| **L-AV-07** | El crucero alto se cuenta con un corte a negro, no se vuela | El perfil era alto, después bajo ([TESTIMONIO_URETA][TU]) | Decidido al ver que las alturas están comprimidas ([PH], «EL CRUCERO ALTO») | [pruebas_misiones.js](../../src/data/pruebas_misiones.js) |
| **L-AV-08** | El Pampa se puede volar (hoy no está abierto) | Voló por primera vez en 1984: no estuvo en la guerra | La ficha lo avisa: «no estuvo en Malvinas. Acá, sí» | [planes.js](../../src/data/planes.js) |
| **L-AV-09** | El Mirage 5P peruano pelea (hoy no está abierto) | Llegaron diez y nunca entraron en combate ([PH], «Los Mirage 5P del Perú») | La ficha lo avisa: «Acá, sí» | [planes.js](../../src/data/planes.js) |
| **L-AV-10** | El tero blanco pintado en el avión de los Fieles | Los A-4 iban camuflados ([PH], «¿Los A-4 de Malvinas iban camuflados?») | Decidido el 22/8: camuflaje de época y el tero como silueta | [AVIONES_ESCUADRON](../historia/AVIONES_ESCUADRON.md) |

### Armas

| Id | Qué hace el juego | Cómo era | Por qué | Dónde está |
|---|---|---|---|---|
| **L-AR-01** | La espoleta se arma en décimas de segundo | Segundos: 4 y después 2 según un piloto; 3 según la Fuerza Aérea ([TESTIMONIO_URETA][TU], [SABIAS_QUE][SQ]) | Tiempos comprimidos para que se pueda jugar | [bombas.js](../../src/data/bombas.js), [blanco.js](../../src/data/blanco.js) |
| **L-AR-02** | La MK-17 puede fallar aunque hagas todo bien, con un tope de fallas seguidas | Muchas pegaban y no explotaban. El porcentaje del juego no es una estadística | «Transmitir la frustración» (30/9) | [bombas.js](../../src/data/bombas.js) |
| **L-AR-03** | La BRP-250 explota a la vista, en el casco | Usaban un retardo de 12 s para que pasaran los aviones de atrás ([TESTIMONIO_URETA][TU]) | Pedido del autor: «Es licencia de juego» ([PH], «LAS DOS BOMBAS») | [bombas.js](../../src/data/bombas.js) |
| **L-AR-04** | LAS ISLAS: la bomba se vuelve a cargar en vuelo, con una espera larga | Se tiraban las que se llevaban ([ARMAMENTO_1982][AR]) | «Un casteo largo», pedido del autor el 29/11 | [tuning.js](../../src/data/tuning.js) |
| **L-AR-06** | Carta de cañón rotativo | Ningún avión argentino lo tenía, dice la propia carta | La carta dice «LICENCIA DEL JUEGO» | [cartas_lee.js][CL] |
| **L-AR-07** | Cartas de blindaje, munición perforante y cintas más largas | Mejoras inventadas | La carta lo avisa | [cartas_lee.js][CL] |
| **L-AR-08** | Neptune y jets del Escuadrón Fénix con cañón liviano | Volaban desarmados, dice la carta | «Para que puedas volarlos igual» | [cartas_lee.js][CL] |
| **L-AR-09** | Después de lanzarlo, el jugador pilotea el Exocet | El radar del avión enganchaba el blanco y el misil seguía solo ([PH], «La cabina del Super Étendard») | Es el clímax jugable («EL PULSO») | [PLAN_EL_PULSO](../sistemas/PLAN_EL_PULSO.md) |
| **L-AR-10** | A un Harrier se lo echa a cañonazos | No hay un caso documentado en el repo | El plan lo llama «mentira permitida» ([PH], «Los Harrier en la cola») | [PLAN_HARRIERS](../sistemas/PLAN_HARRIERS_PERSECUCION.md) |
| **L-AR-11** | El Sea Dart deja de guiar en el último tramo, y ahí se esquiva | La táctica real contada era esperar unos 2 s tras el lanzamiento y quebrar ([PH], «CONTRAMEDIDAS») | En el juego todo el vuelo del misil dura unos 2 s, así que se cuenta al revés (25/12) | [tuning.js](../../src/data/tuning.js) |
| **L-AR-12** | El Dagger lleva 3 tanques y 2 bombas (configuración «India»), más que el tope de 3 cargas de los demás | Un piloto dice que llevaban una sola bomba ([TESTIMONIO_URETA][TU]) | Excepción mantenida por el autor el 4/12. Ver C-AR-04 | [cargas.js](../../src/data/cargas.js) |
| **L-AR-13** | La bomba cae con más gravedad que la real, para que la curva se lea de cerca | Una bomba de caída libre describe la misma curva, más larga | Pedido del autor el 25/12: «la bomba tiene más caída, tiro oblicuo» | [tuning.js](../../src/data/tuning.js) |

### Misiones y combate

| Id | Qué hace el juego | Cómo era | Por qué | Dónde está |
|---|---|---|---|---|
| **L-MI-01** | Sheffield: después de lanzar, volás sobre el buque | Se lanzó a 20–30 millas y nunca lo vieron ([R1_ESQUEMAS][R1]) | «LICENCIA», en el código | [libro_vuelo.js][LV] |
| **L-MI-02** | Las distancias de la pantalla no son las reales (Sheffield, Glasgow) | Unos 650 y 780 km, según el comentario del código | «LICENCIA», en el código | [libro_vuelo.js][LV] |
| **L-MI-03** | Al soltar, el avión pasa **a través** del buque y corta a negro | Pasaban por encima, rozando los mástiles ([PH], «¿SE LE PASABA POR ENCIMA AL BUQUE?») | Decisión de diseño del 23/9 | [blanco.js](../../src/data/blanco.js) |
| **L-MI-04** | Belgrano: zonas «?», humo sobre las balsas y círculos para que te tome el radar | Las fuentes no hablan de humo ni de zonas; la búsqueda fue en cuadrados ([PH], «El rescate del Belgrano») | Mecánicas pedidas por el autor | [busqueda.js](../../src/data/busqueda.js) |
| **L-MI-05** | Belgrano: se vuela un solo Neptune | Fueron dos, uno relevó al otro ([PH], mismo título) | Pedido del autor del 25/11 | [libro_vuelo.js][LV] |
| **L-MI-06** | Si errás o te bajan en los modos rápidos, sigue otro avión de la fila | La pasada era una sola por avión, pero atacaban varios ([PH], «¿ATACABA UN SOLO AVIÓN?») | Los relevos son las vidas del jugador | [MECANICAS][ME] |
| **L-MI-07** | El resultado de tu vuelo puede no ser el histórico | — | Al final siempre se cuenta lo que pasó, salga como salga | [libro_vuelo.js][LV] |

### Mapa y lugares

| Id | Qué hace el juego | Cómo era | Por qué | Dónde está |
|---|---|---|---|---|
| **L-MA-01** | LAS ISLAS: un A-4 despega de Puerto Argentino | Los A-4 volaban desde el continente ([ARMAMENTO_1982][AR]) | «Licencia del modo» ([PH], «La base de donde se despega») | [islas_teatro.js][IT] |
| **L-MA-02** | LAS ISLAS: los portaaviones están en el borde este del mapa | Estaban mucho más lejos, dice el código | El mapa termina ahí | [islas_teatro.js][IT] |
| **L-MA-03** | Hay banderas argentinas en varios puestos | El código avisa que no se afirma que ahí hubiera una | «Puestos del juego» | [islas_teatro.js][IT] |
| **L-MA-04** | El terreno del pasillo es inventado por tramos | Las islas reales están solo en LAS ISLAS ([ANALISIS_ISLAS_REALES](../proyecto/ANALISIS_ISLAS_REALES.md)) | El pasillo es un viaje, no un mapa | [GUIA_GEOGRAFIA](../sistemas/GUIA_GEOGRAFIA.md) |
| **L-MA-05** | Batalla en Puerto San Carlos: cantidades, vehículos y carpas | El combate fue real, el 21/5 ([BATALLAS_TIERRA][BT]) | Los números y objetos son del juego, dice el código. No da puntos ni te tiran | [islas_batallas.js](../../src/data/islas_batallas.js) |
| **L-MA-06** | Lo que rodea la pista de Puerto Argentino | Sin verificar | «Es ambientación» ([PH], «La base de donde se despega») | [islas_base.js](../../src/data/islas_base.js) |

### Personajes

| Id | Qué hace el juego | Cómo era | Por qué | Dónde está |
|---|---|---|---|---|
| **L-PE-01** | Los Fieles de Plata, Esteban «Tero», Mateo, el Turco, Pichón, Puma, Gitano y Vasco | Son inventados | «La primera línea protege a la gente real» ([PLACAS_HISTORICAS][PL]) | [apéndice del guion](../historia/GUION_LECTURA_APENDICE.md) (cuenta el final) |
| **L-PE-02** | Los pilotos sin nombre llevan apellidos sorteados | No es una lista de combatientes | Regla: no señalar a nadie. Ver D-PE-01 | [apellidos.js](../../src/data/apellidos.js) |
| **L-PE-03** | Juan, un mecánico de hoy, cuenta la historia | Es inventado | Solo cuenta lo real: los inventos van sin su cara | [juan_notas.js](../../src/data/juan_notas.js) |

### Combustible, clima y eyección

| Id | Qué hace el juego | Cómo era | Por qué | Dónde está |
|---|---|---|---|---|
| **L-CO-01** | La Chancha viene siempre que la llamás y frena la aparición de enemigos | Eran dos cisternas para toda la guerra, y un día el punto de encuentro quedó a 120 km ([SABIAS_QUE][SQ], fichas 1 y 2) | «Tiene que venir SIEMPRE» (29/11) | [tuning.js](../../src/data/tuning.js), [SPEC_PODER_CHANCHA](../sistemas/SPEC_PODER_CHANCHA.md) |
| **L-CO-02** | Una nube lava la sal del vidrio | El relato que trajo el autor dice que ni la lluvia la sacaba ([PH], «La sal en el parabrisas») | «Se dejó la nube por juego» (19/11) | [salitre.js](../../src/systems/salitre.js) |
| **L-CO-03** | Cuánto hielo, frío y sal junta cada avión | Los números son de diseño ([CLIMA_FRIO][CF]) | Que cada avión se sienta distinto | [perfiles.js](../../src/data/perfiles.js), [frio.js](../../src/data/frio.js) |
| **L-CO-04** | Eyectarte a tiempo suma puntos y te rescatan | Un rescate real podía ser de horas en el agua ([SABIAS_QUE][SQ], ficha 23) | Premiar que el piloto se salve | [MECANICAS][ME], [CHANGELOG](../../CHANGELOG.md) 0.35.0 |

### El juego como arcade

| Id | Qué hace el juego | Por qué | Dónde está |
|---|---|---|---|
| **L-JU-01** | Poder RASANTE: el avión vuela, esquiva y tira solo mientras jugás con una aguja (a prueba desde el 25/12) | El juego activando su propio nombre | [SPEC_PODER_RASANTE](../sistemas/SPEC_PODER_RASANTE.md) |
| **L-JU-02** | MOMENTUM y Concentración frenan el tiempo. La carta dice: «nadie frena el tiempo» | Evoca lo que cuentan los pilotos de la corrida final | [cartas_lee.js][CL] |
| **L-JU-03** | Puntos, multiplicador por volar bajo, rachas y ranking | Arcade: volar bajo es lo que más paga | [MECANICAS][ME] |
| **L-JU-04** | Cartas de mejora durante la corrida. Once salen de hechos de 1982, pero el efecto es invento ([PH], «LAS CARTAS DE INTELIGENCIA») | Variedad entre partidas | [banco_suelto.js](../../src/data/banco_suelto.js) |
| **L-JU-05** | Taller en vuelo: mandás a reparar aviones y vuelven en segundos | Ritmo arcade | [PLAN_ROGUELIKE_SUELTOS](../sistemas/PLAN_ROGUELIKE_SUELTOS.md) |
| **L-JU-06** | Aros, vuelo en paz y contrarreloj con apuesta de puntos | Jugar con el vuelo, sin guerra | [cuarentena.js](../../src/data/cuarentena.js) |
| **L-JU-07** | El radar propio del Super Étendard nombra lo que ve | Pedido del autor. El radar real mostraba ecos sin nombre ([PH], «La cabina del Super Étendard») | [radarSE.js](../../src/render/radarSE.js) |
| **L-JU-08** | A cañonazos se abre un hueco en una ola y se pasa sin daño | Idea del autor, 25/12 | [brecha.js](../../src/core/brecha.js) |
| **L-JU-09** | Atravesar la columna de agua de un cañonazo sacude y moja, pero no daña | Pedido del autor, 25/12 | [cruce.js](../../src/core/cruce.js) |
| **L-JU-10** | LAS ISLAS: viaje rápido de un punto a otro del mapa, y tienda en Puerto Argentino | Ritmo arcade, pedido del autor | [viaje.js](../../src/core/viaje.js) |
| **L-JU-11** | La mira se engancha sola a un blanco durante la concentración | Pedido del autor, 25/12 | [enganche.js](../../src/core/enganche.js) |

---

## Diferencias sin decisión clara

Acá falta la palabra de Matías: ¿es licencia o se corrige?

| Id | Qué hace el juego | Qué dice el repo que era | Dónde está |
|---|---|---|---|
| **D-AV-01** | En rasante vuela a unos 330–370 km/h, y a unos 630 a fondo | El autor trajo 420 nudos (778 km/h); otra captura habla de unos 900 en el ataque. El 2/10 el autor decidió no tocarlo, «como duda» ([PH], «LA VELOCIDAD DE CRUCERO») | [tuning.js](../../src/data/tuning.js) |
| **D-AV-02** | Dagger y Mirage buscan con un radar corto (decidido con el autor el 23/11, pero la ficha del Dagger dice «sin radar») | El Dagger tenía un telémetro: medía distancia, no buscaba ([PH], «Super Étendard, Dagger y Mirage») | [radar_propio.js](../../src/data/radar_propio.js) |
| **D-AV-03** | El radar del Super Étendard sirve desde los 22 m | Los relatos hablan de 150 a 760 m ([PH], «La cabina del Super Étendard») | [radar_propio.js](../../src/data/radar_propio.js) |
| **D-AV-04** | El Super Étendard no tiene alertador propio | Lo tenía, y sonó en vuelo (mismo título) | [SPEC_MODO_PASADA](../sistemas/SPEC_MODO_PASADA.md) |
| **D-AV-05** | A-4 y Super Étendard llevan chafitas y bengalas | De fábrica no tenían nada. El invento casero está documentado para Mirage, Dagger, Canberra y Hércules ([PH], «CONTRAMEDIDAS») | [tuning.js](../../src/data/tuning.js) |
| **D-AV-06** | Amarillo solo en una franja del ala, y panza celeste grisácea | Las referencias suman deriva y tanques. No hay fuente primaria ([PH], «A-4 de San Julián») | [modelos.py](../../tools/blender/modelos.py) |
| **D-AR-01** | El cañón no cuenta tiros: solo se recalienta. En los modos rápidos las bombas vuelven cada pocos segundos | 100 proyectiles por cañón, y se trababan ([ARMAMENTO_1982][AR]) | [MECANICAS][ME] |
| **D-CO-03** | En PATRIA, CICLO y LAS ISLAS la altura no cambia el gasto de combustible | Volar bajo gastaba más ([TESTIMONIO_URETA][TU]). En el libro de vuelo sí está | [MECANICAS][ME] |
| **D-BU-01** | En LAS ISLAS, Broadsword, Plymouth y Yarmouth usan el dibujo de una fragata Tipo 21, y el Stromness, el de un buque de desembarco | Broadsword era Tipo 22; Plymouth y Yarmouth, clase Rothesay ([PH], «El teatro de las islas») | [ships.js](../../src/data/ships.js) (el comentario los llama aproximación) |
| **D-BU-02** | El Sea Wolf aparece en todo buque que atacás con bombas | Era de las fragatas Tipo 22. La propia duda dice «no es fiel» ([PH], «La pantalla de derrota», punto 8) | [tuning.js](../../src/data/tuning.js) |
| **D-BU-03** | Hay un Rapier montado sobre un camión Bedford | No se encontró registro ([PH], «EL CAMIÓN ANTIAÉREO») | [modelos_tierra.py](../../tools/blender/modelos_tierra.py) |
| **D-BU-04** | El cañón del buque solo levanta columnas de agua | Un piloto cuenta estallidos negros en el aire ([TESTIMONIO_URETA][TU]) | [artilleria.js](../../src/systems/artilleria.js) |
| **D-MI-01** | Se ataca en fila | Un piloto dice que iban casi en línea, uno al lado del otro ([TESTIMONIO_URETA][TU]). El repo también registra «en fila» ([PH], «¿ATACABA UN SOLO AVIÓN?») | [MECANICAS][ME] |
| **D-MI-02** | LAS ISLAS es el 24 de mayo, y muestra una batalla del 21 | El combate de Puerto San Carlos fue el 21 ([BATALLAS_TIERRA][BT]) | [islas_batallas.js](../../src/data/islas_batallas.js) |
| **D-MI-03** | Plymouth: las bombas detonan casi siempre | Ninguna explotó de forma normal ([PH], «La Plymouth (r4)») | [bombas.js](../../src/data/bombas.js) |
| **D-MI-04** | Belgrano: el mismo Neptune ve la mancha y las balsas | Las fuentes ponen las balsas hacia el mediodía, con dudas sobre qué avión ([PH], «El rescate del Belgrano») | [libro_vuelo.js][LV] |
| **D-PE-01** | En la salida del Invencible aparecen apellidos de personas reales | La regla escrita en el mismo archivo dice «sin nombres de personas reales en pantalla». Además, la lista de apellidos comunes tiene algunos que coinciden con los de pilotos caídos | [libro_vuelo.js][LV], [apellidos.js](../../src/data/apellidos.js) |
| **D-CO-01** | La carta del taller dice que uno de cada tres se volvía | Sale de una muestra que el propio documento llama no estadística ([FALLAS_1982][FA]); la investigación la descartó para textos públicos ([SABIAS_QUE][SQ], punto 7) | [cartas_lee.js][CL] |
| **D-CO-02** | La carta de la eyección dice «EN EL AGUA HELADA, MINUTOS» | El único caso documentado que se encontró fue de más de seis horas, con traje ([SABIAS_QUE][SQ], punto 8) | [cartas_lee.js][CL] |

---

## Lo real que se respeta

### La guerra aérea

| Id | Qué respeta el juego | Cómo se ve | Respaldo |
|---|---|---|---|
| **R-VU-01** | Volar pegado al mar achicaba la distancia a la que te veía el radar. No te hacía invisible | Subir es que te vean | [PH], «EL RADAR QUE TE BUSCA» y «¿EL BARCO TE VEÍA VENIR?» |
| **R-VU-02** | Los buques con radar avisaban y mandaban a los Sea Harrier | Si te detectan, vienen los Harrier | [PH], «EL RADAR QUE TE BUSCA» |
| **R-VU-03** | Se pasaba por encima del buque a 10–15 m y se escapaba al ras | La banda de suelta y la escapada | [PH], «¿SE LE PASABA POR ENCIMA AL BUQUE?» |
| **R-VU-04** | Volar bajo gastaba más combustible | En el libro de vuelo, el consumo sube al ras (en los modos rápidos no: D-CO-03) | [TESTIMONIO_URETA][TU] |
| **R-VU-05** | Los A-4 no avisaban si los enganchaba un radar | Lo cuentan la ficha del avión y una estampita. La barra de radar de la pantalla es información para el jugador | [PH], «CONTRAMEDIDAS» |
| **R-VU-06** | La sal tapaba el parabrisas y se resolvió con silicona en aerosol | La costra blanca y su carta | [SABIAS_QUE][SQ], ficha 19 |
| **R-VU-07** | Los mecánicos trabajaban día y noche para sumar un avión más | Fallas, taller y cartas | [SABIAS_QUE][SQ], ficha 24 |
| **R-VU-08** | Bombas que se trababan y no salían | Puede pasarte al soltar. La frecuencia es del juego | [FALLAS_1982][FA] |

### Armas

| Id | Qué respeta el juego | Cómo se ve | Respaldo |
|---|---|---|---|
| **R-AR-01** | Soltadas muy bajo, las bombas no llegaban a armarse | «NO EXPLOTÓ» | [SABIAS_QUE][SQ], fichas 6 y 7; [PH], «ARMAMENTO DE LOS A-4» |
| **R-AR-02** | La MK-17 era británica; la BRP-250, española, con paracaídas de freno | El origen de cada una se muestra en el juego | [ARMAMENTO_1982][AR]; [PH], «LAS DOS BOMBAS» |
| **R-AR-03** | Se cambiaron las espoletas durante la guerra | Las bombas mejoran con la fecha | [SABIAS_QUE][SQ], fuente 6. La fecha exacta: C-AR-02 |
| **R-AR-04** | La Armada tenía cinco Exocet para aviones y los usó todos | El del 30/5 es «el último» | [SABIAS_QUE][SQ], ficha 15 |
| **R-AR-05** | Los A-4 llevaban dos cañones de 20 mm que se trababan, y hasta tres cargas bajo el ala | Cargas a elegir; tope de tres | [ARMAMENTO_1982][AR] |
| **R-AR-06** | Los Sea Harrier tenían el Sidewinder AIM-9L | Es el misil que te tiran | [SABIAS_QUE][SQ], ficha 9 |
| **R-AR-07** | Sea Dart en los Tipo 42, Sea Wolf en los Tipo 22, Sea Cat en los Tipo 21 | Cada misil se comporta distinto | [PH], «EL ARMAMENTO DE CADA BUQUE» |
| **R-AR-08** | Las tiras de aluminio se cortaron con una máquina de hacer fideos | Las «chafitas» y su carta | [PH], «CONTRAMEDIDAS» |
| **R-AR-09** | En Dagger y Mirage iban en el aerofreno: soltarlas frenaba | Tirar chafitas te frena | [PH], «CONTRAMEDIDAS» |
| **R-AR-10** | Un Exocet de buque se lanzó desde tierra y le dio al Glamorgan el 12/6 | Carta de la ITB | [SABIAS_QUE][SQ], ficha 21 |

### Aviones y apoyo

| Id | Qué respeta el juego | Cómo se ve | Respaldo |
|---|---|---|---|
| **R-AV-01** | A-4B, A-4C y A-4Q, Dagger y Super Étendard, cada uno con su fuerza y su base | La ficha de cada avión | [AVIONES_CATALOGO](../historia/AVIONES_CATALOGO.md) |
| **R-AV-02** | El Dagger no cargaba combustible en vuelo | No puede llamar a la Chancha | [TESTIMONIO_URETA][TU] |
| **R-AV-03** | Había solo dos KC-130 cisterna | La carta del segundo KC-130 | [SABIAS_QUE][SQ], ficha 1 |
| **R-AV-04** | Un A-4 perforado volvió enganchado a la cisterna | A medias: se puede cargar un rato largo enganchado, no todo el regreso | [SABIAS_QUE][SQ], ficha 4 |
| **R-AV-05** | El Super Étendard tenía visor HUD, radar y navegación inercial, sobre un tablero de relojes | Su tablero propio | [PH], «La cabina del Super Étendard» |
| **R-AV-06** | Aviones civiles del Escuadrón Fénix hacían de señuelo. Un Learjet cayó el 7/6, con cinco muertos | Carta y ficha | [SABIAS_QUE][SQ], ficha 22 y punto 9 |
| **R-AV-07** | Los Neptune de la Armada buscaban a la flota | El que guía a los Super Étendard | [SABIAS_QUE][SQ], ficha 16 |

### Las salidas del libro de vuelo

Qué salidas están abiertas lo dice `LIBRO_PUBLICAS` en [libro_vuelo.js][LV]. Al 25/12 es **una sola: el Invencible**.

| Id | Salida | Lo que se respeta | Respaldo |
|---|---|---|---|
| **R-MI-01** | Belgrano, 3/5 | Dos Neptune buscaron muy bajo; el segundo vio la mancha de aceite después de las 09:00 | [R6_ESQUEMAS][R6]; [PH], «El rescate del Belgrano» |
| **R-MI-02** | Sheffield, 4/5 | Dos Super Étendard desde Río Grande, guiados por un Neptune; lanzaron a las 11:04, hora argentina. La cronología británica pone 14:02, en su reloj. Murieron 20 | [R1_ESQUEMAS][R1]; [PH], «La hora del Sheffield» y «Cifras de bajas» |
| **R-MI-03** | Glasgow, 12/5 | Dos escuadrillas de A-4B; de ocho volvieron cuatro. Una bomba atravesó el buque. Uno cayó por fuego propio | [R2_ESQUEMAS][R2]; [PH], «La Glasgow (r2)» |
| **R-MI-04** | Ardent, 21/5 | Tres A-4Q de la Armada; dos Sea Harrier derribaron a los tres. Murieron 22 en el buque | [R3_ESQUEMAS][R3]; [PH], «Cifras de bajas» |
| **R-MI-05** | Plymouth, 8/6 | Daggers desde Río Grande, sin carga en vuelo; volvieron todos | [R4_ESQUEMAS][R4] |
| **R-MI-06** | Invencible, 30/5 | Dos Super Étendard con el último Exocet y cuatro A-4C detrás. Dos A-4C fueron derribados y sus pilotos murieron | [R5_ESQUEMAS][R5]; [TESTIMONIO_URETA][TU] |

**El Invencible, con las dos versiones.** El juego afirma la argentina: el Exocet y las bombas lo alcanzaron, y los pilotos lo contaron igual al ser interrogados por separado. La británica dice que el portaaviones no fue alcanzado y que los A-4C atacaron otro buque ([PLAN_INVINCIBLE](../historia/misiones/PLAN_INVINCIBLE.md); [PH], «Los A-4C del 30 de mayo»).

### Mapa, gente y tono

| Id | Qué respeta el juego | Cómo se ve | Respaldo |
|---|---|---|---|
| **R-MA-01** | El relieve de las islas sale de datos reales de altura | El modo LAS ISLAS | [islas_dem.js](../../src/data/islas_dem.js); ver [TECNOLOGIA](TECNOLOGIA.md) |
| **R-MA-02** | Se usan los nombres argentinos | Puerto Argentino, Pradera del Ganso, Isla Borbón | [islas_teatro.js][IT] |
| **R-MA-03** | En Puerto San Carlos, el 21/5, una sección argentina combatió y se replegó | La batalla en tierra | [BATALLAS_TIERRA][BT] |
| **R-MA-04** | El frío, el viento y el mar de esas fechas | Clima, hielo y olas | [CLIMA_FRIO][CF] (los números del juego: L-CO-03) |
| **R-GE-01** | El Narwal era un pesquero civil. Lo atacaron el 9/5: un muerto, doce heridos | Campaña (bloqueada) | [PH], «El ARA Narwal» |
| **R-GE-02** | Perú transfirió diez Mirage 5P, con las escarapelas argentinas ya pintadas. Fue una venta | Campaña (bloqueada) y ficha | [PH], «Los Mirage 5P del Perú» |
| **R-GE-03** | Hubo mujeres en Malvinas | Verificado; cómo entra en el guion está abierto | [PH], «LAS MUJERES EN MALVINAS» |
| **R-GE-04** | Los conscriptos y el sorteo de la colimba | La historia de Mateo (bloqueada) | [PH], «LA COLIMBA DE MATEO» |
| **R-GE-05** | Las bajas de los dos lados se cuentan, no se festejan | Placas y finales | [PLACAS_HISTORICAS][PL]; [PH], «Cifras de bajas» |
| **R-GE-06** | «La Bombola», «la Chancha» y otras voces de época se anotan con su origen | Diálogos y fichas | [TESTIMONIO_URETA][TU] («la Bombola», que hoy no está en el juego); «la Chancha»: C-GE-03 |

### Música y voces

| Id | Qué hay | Respaldo |
|---|---|---|
| **R-MU-01** | Hay un pack original y un pack «patrio» de reversiones. La música se generó con IA; las letras son humanas | [SOUNDTRACK](../historia/SOUNDTRACK.md), [STEAM_TIENDA](../publicacion/STEAM_TIENDA.md) |
| **R-MU-02** | El Turco habla en tucumano, con reglas escritas | [VOZ_TURCO](../historia/VOZ_TURCO.md). La vigencia en 1982: C-GE-04 |

---

## Por confirmar

El detalle está en [PREGUNTAS_HISTORICAS][PH]; acá va solo el título para encontrarlo.

| Id | La duda | Sección |
|---|---|---|
| **C-AR-01** | ¿Cuánto tardaba en armarse la espoleta? Hay 4, 3, 2,6 y 2 segundos. En público: «unos 3 a 4 segundos» | «El tiempo de armado de la espoleta» |
| **C-AR-02** | Fecha exacta del cambio de bombas (el juego usa el 25/5) | «LAS DOS BOMBAS» |
| **C-AR-03** | ¿Los Canberra llevaban bengalas o solo chaff? | «Las bengalas de los Canberra» |
| **C-AR-04** | ¿Una o dos bombas en el Dagger? ¿Existió la «India»? | «Cuántas bombas llevaba el Dagger» y «La carga máxima» |
| **C-AR-05** | Armas menores de cada buque | «EL ARMAMENTO DE CADA BUQUE» |
| **C-AR-06** | Dónde se fabricó el chaff: hay fuentes por Paraná y por Comodoro Rivadavia. Una nota del 8/10 lo da por resuelto (Paraná) y otra lo deja abierto | «CONTRAMEDIDAS» |
| **C-AV-01** | Velocidades reales al ras, por avión | «LA VELOCIDAD DE CRUCERO EN RASANTE» |
| **C-AV-02** | Litros de cada avión y de sus tanques | la del 29/11 sobre el combustible en litros |
| **C-AV-03** | Cuántos aviones hubo y cuántos se perdieron | «CUANTOS HUBO Y CUANTOS SE PERDIERON» |
| **C-AV-04** | La pintura de los A-4C y de San Julián | «La pintura del A-4C» y «A-4 de San Julián» |
| **C-AV-05** | Hielo, sal y sonda de Super Étendard, Dagger y Mirage | «Super Étendard, Dagger y Mirage» |
| **C-AV-06** | Alcance y descenso de cada avión | la del 23/9 sobre el combustible como alcance, y «EL CRUCERO ALTO» |
| **C-AV-07** | Cómo y cuántas bombas tiraba el Hércules bombardero | «EL HÉRCULES BOMBARDERO (TC-68)» |
| **C-AV-08** | Cuándo llegaron los Mirage de Perú: 4/6, 5/6 o mediados de mayo | «Los Mirage 5P del Perú»; [CRONOLOGIA_1982][CR] |
| **C-MI-01** | Qué bombas llevaban los A-4C del 30/5, cuántas, y qué matrículas volaron | «Los A-4C del 30 de mayo» y «Super Étendard, Dagger y Mirage» |
| **C-MI-02** | Horas de despegue de los Neptune | «El rescate del Belgrano» |
| **C-MI-03** | Dónde estaba la Glasgow el 12/5 | «La Glasgow (r2)» |
| **C-MI-04** | Qué bomba llevaban los Dagger contra la Plymouth | «La Plymouth (r4)» |
| **C-MA-01** | Qué buques había en San Carlos el 24/5 y dónde. En el juego son ejemplos, a ~1 km | «El teatro de las islas» |
| **C-MA-02** | Cómo era la base de Puerto Argentino | «La base de donde se despega en LAS ISLAS» |
| **C-MA-03** | ¿Hubo combate en tierra el 24/5? Cantidades y repliegues | «Las batallas en tierra» |
| **C-GE-01** | Bajas del Antelope (2) y reparto entre Sir Galahad (48) y Sir Tristram. Del Glamorgan, 13 o 14 ([PLACAS_HISTORICAS][PL]) | «Cifras de bajas» |
| **C-GE-02** | **¿De quién es la frase del cierre?** El guion dice Diego Iorio; [strings.js](../../src/data/strings.js) firma Ricardo Iorio | «La atribución de la frase que cierra el juego» |
| **C-GE-03** | ¿Le decían «la Chancha» en 1982? | «Poder LA CHANCHA» |
| **C-GE-04** | ¿Los tucumanismos del Turco se usaban en 1982? | «Tucumanismos del Turco» |
| **C-GE-05** | Otras dos frases sin atribución firme | «La frase del post-créditos» y «La frase de las turbinas» |
| **C-GE-06** | Si entra la colaboración de Chile con el Reino Unido (hoy no) | «la colaboración de Chile» |

[PH]: ../historia/PREGUNTAS_HISTORICAS.md
[TU]: ../historia/TESTIMONIO_URETA.md
[AR]: ../historia/ARMAMENTO_1982.md
[SQ]: ../publicacion/SABIAS_QUE.md
[TR]: ../sistemas/PLAN_TRANSONICO.md
[ME]: ../MECANICAS.md
[FA]: ../sistemas/FALLAS_1982.md
[CF]: ../historia/CLIMA_FRIO_AVIONES.md
[BT]: ../historia/BATALLAS_TIERRA.md
[PL]: ../historia/PLACAS_HISTORICAS.md
[CR]: ../historia/misiones/CRONOLOGIA_1982.md
[CL]: ../../src/data/cartas_lee.js
[LV]: ../../src/data/libro_vuelo.js
[IT]: ../../src/data/islas_teatro.js
[R1]: ../historia/misiones/R1_ESQUEMAS.md
[R2]: ../historia/misiones/R2_ESQUEMAS.md
[R3]: ../historia/misiones/R3_ESQUEMAS.md
[R4]: ../historia/misiones/R4_ESQUEMAS.md
[R5]: ../historia/misiones/R5_ESQUEMAS.md
[R6]: ../historia/misiones/R6_ESQUEMAS.md

# EL CAÑÓN DE CADA AVIÓN — propuesta (17/12) · CONSTRUIDO el 18/12

> **Respuestas del autor (18/12, vía DEMO):** números de juego, sin investigar · solo calor, sin munición · el 30 mm pega más
> también contra aviones · cartas por ESCUADRILLA. Construido: `data/canones.js` (`CANONES` por tipo + `ARMA_DE` por avión,
> que VISUALES puede mudar a `planes.js armas`), `systems/flight.js` (base × carta), `run.arma` en game.js. El A-4 y el
> Hércules quedan idénticos (medido en Node). Pendiente: la ficha del selector no muestra el arma todavía.

Pedido del autor (vía DEMO): que el cañón de cada avión se comporte con sus características reales, y que las cartas sean
**multiplicadores** sobre esa base, con cambio de look y sonido. VISUALES hace las bocas exactas (Blender) y el look/sonido
por tipo. **No se construye nada hasta el OK del autor.**

## 1 · Cómo está hoy (relevado en el código)

| Qué | Dónde | Valor hoy |
|---|---|---|
| Cadencia | `METRALLAS` (data/tuning.js) | 9 tiros/s la COMÚN, **igual para todos los aviones** |
| Cuánto dura la ráfaga | `CINTAS` (tuning.js) | 3,125 s hasta recalentar, igual para todos |
| Daño por bala contra aviones/obstáculos | collision.js:891 | 1, **igual para todos** (20 o 30 mm da lo mismo) |
| Daño contra las piezas del buque | `CALIBRE_AVION` (sistemas_buque.js) | 30 mm = ×1,6 (Dagger, Mirage, SUE, Pampa, MB-339); el resto 20 mm = ×1 |
| Velocidad de la bala | collision.js:855 | 300, igual para todos |
| Dispersión | flight.js | **ninguna**: dos chorros que convergen en la mira |
| Bocas | flight.js `GUN_X` | ±0,9 alternando, igual para todos |
| Munición | — | **no existe**: el límite es el calor |
| Trabas | `TIRO_SUELTO` + falla de cañón + frío | igual para todos, salvo el frío (`frio.canon` en perfiles.js) |
| Sonido | data/sfx.js | `gun` / `gunPlata` / `gunOro` según la carta, igual para todos |
| Excepción | planes.js `nuncaCanon` | el HÉRCULES: sin cañón, ni por carta (18/12) |

Lo único que ya distingue al avión: el calibre contra el buque, el frío y el Hércules.

## 2 · Las cartas que tocan el cañón

| Carta | Dónde | Hoy hace | Precio en la tienda |
|---|---|---|---|
| METRALLA DE PLATA (`metralla2`) | upgrades.js | cadencia 18 (×2) | 1500 |
| METRALLA DE ORO (`metralla3`) | upgrades.js | cadencia 31,5 (×3,5), 1 s de giro antes del primer tiro | 2400 |
| CINTA LARGA (`cinta2`) | upgrades.js | ráfaga 4,7 s (×1,5) | 1500 |
| CINTA ENTERA (`cinta3`) | upgrades.js | ráfaga 6,25 s (×2) | 2400 |
| BALA PERFORANTE (`potencia2`) | banco_suelto.js | daño ×1,5; calienta +7,5 % | 1500 |
| BALA PERFORANTE II (`potencia3`) | banco_suelto.js | daño ×2; calienta +15 % | 2400 |
| CAÑÓN (`canon`) | banco_suelto.js | le da el cañón común a los que no tienen | 1500 |

Las fallas del cañón (no son cartas): RECALIENTA ×1,5 de calor, UN SOLO CAÑÓN ×0,5 de cadencia, CAÑONES MUDOS.

Hoy PLATA, ORO y las CINTAS son valores fijos, iguales en cualquier avión. Pasarlas a multiplicador da los mismos números
en el A-4 y escala en los demás.

## 3 · Lo que dicen las fuentes de los docs

| Avión | Arma | Fuente | Estado |
|---|---|---|---|
| A-4B / A-4C / A-4Q | 2 × Colt Mk 12 de 20 mm, **100 tiros cada uno, 1.000 disparos por minuto cada uno** → ≈6 s de fuego en toda la salida (cálculo del doc, no cita); se trababan, más después de maniobras fuertes (testimonio A-4C 30/5; A-4Q por pérdida de nitrógeno) | ARMAMENTO_1982 §1–2, AVIONES_CATALOGO §1, PREGUNTAS_HISTORICAS:843 | ✅ verificado |
| Dagger | 2 × DEFA 552 de 30 mm | CLIMA_FRIO_AVIONES §3 (Wikipedia, SAAF), PREGUNTAS:200 | ✅ verificado |
| Posición de las bocas | raíz alar en el A-4 | ARMAMENTO_1982 §2 | ✅ solo el A-4; el resto ⚠ |
| Super Étendard | 2 × DEFA 552 de 30 mm | CLIMA_FRIO_AVIONES §4 lo dice, pero sus fuentes son del clima, no del arma | ⚠ **sin fuente del arma** |
| Mirage 5P | DEFA 552 de 30 mm | CLIMA_FRIO_AVIONES §5 lo dice, sin fuente del arma | ⚠ **sin fuente del arma** |
| Pucará | 2 × Hispano-Suiza HS.804 de 20 mm + 4 × FN Browning de 7,62 mm | CLIMA_FRIO_AVIONES §7 | ✅ en el doc |
| MB-339A | pods DEFA 553 de 30 mm | CLIMA_FRIO_AVIONES §8 dice "el juego le da" | ⚠ **sin verificar** |
| Pampa | pod DEFA 553 de 30 mm | no estuvo en la guerra; decisión de juego | ⚠ juego |
| Hércules TC-68 | **sin cañón** desde el 18/12 (antes, uno central inventado) | ninguna fuente le da un cañón (PREGUNTAS_HISTORICAS, TC-68) | ✅ decisión del autor |

**Sin fuente en los docs:** la cadencia y los tiros por cañón de los DEFA y los HS.804, y la velocidad de boca de
todos (ARMAMENTO_1982 dice que falta Dagger, Mirage y Super Étendard). Dato a tener en cuenta: el A-4 real tiraba ~33
tiros/s entre los dos cañones durante ~6 s **en toda la salida**; el del juego tira 9/s y se enfría sin fin. Si el autor quiere esos números "reales", se le pide a INVESTIGACIÓN antes de construir;
mientras tanto, los números de abajo son **de juego** y van marcados ⚠.

## 4 · El bloque de datos (acordado con VISUALES: la forma es la de ellos)

Dos lugares, sin campos compartidos:

```js
// data/planes.js, por avión — LO DECLARA VISUALES (qué arma lleva, cuántas bocas, de dónde sale el dato)
armas: { tipo: 'colt20', n: 2, fuente: 'ARMAMENTO_1982 §2' },   // o fuente: '⚠'

// data/canones.js (nuevo) — LO MÍO: los números por TIPO de arma, no por avión
export const CANONES = {
  colt20: { cal: 20, cad: 9, dano: 1, cinta: 3.125, disp: 0, vel: 300, traba: 1, municion: null },
  defa30: { cal: 30, cad: 7, dano: 1.6, cinta: 2.5, disp: 0, vel: 300, traba: 0.6, municion: null },
  // …uno por tipo (tabla de §5)
};
// src/data/anclas_canon.js (generado por VISUALES desde Blender): las bocas por avión, hoja y pose;
// el look y el sonido, también de VISUALES, por `tipo`
```

Por tipo y no por avión: el Dagger, el Mirage y el SUE comparten el DEFA, y una escuadrilla mixta (§9) resuelve el arma
de cada numeral con `CANONES[PLANES[tipoDe(i)].armas.tipo]`. `CALIBRE_AVION` sale (lo da `cal`). El `canon` del Hércules
y `sinCanon` siguen funcionando como hoy.

## 5 · Números por avión (de juego; A-4 = hoy, sin cambios)

| Avión | arma | cad | daño | cinta | disp | traba | bocas | Por qué |
|---|---|---|---|---|---|---|---|---|
| A-4B, A-4C, A-4Q | Colt Mk 12 20 mm | 9 | 1 | 3,125 | 0 | 1 | 2 | la vara: queda **igual que hoy** |
| Dagger, Mirage, SUE | DEFA 552 30 mm | 7 ⚠ | 1,6 | 2,5 ⚠ | 0 | 0,6 ⚠ | 2 | pega más, tira menos, ráfaga más corta (lo que pide AVIONES_CATALOGO §2); a gas: se traba menos |
| Pucará | HS.804 20 mm + FN 7,62 | 14 ⚠ | 0,7 ⚠ | 4 ⚠ | 0,3 ⚠ | 1 | 6 | mucha bala liviana y abierta: "lento, duro y con cañones" |
| MB-339 | DEFA 553 30 mm ⚠ | 6 ⚠ | 1,6 | 2 ⚠ | 0,15 ⚠ | 0,6 | 2 pods | liviano, pods colgados: menos firme |
| Pampa | DEFA 553 30 mm (juego) | 6 ⚠ | 1,6 | 2 ⚠ | 0,15 ⚠ | 0,6 | 1 pod | igual al MB-339 con un solo pod |
| Hércules | central (juego) | 2,4 | 4 | igual que hoy | 0 | 1 | 1 | **queda igual**, solo se muda el dato |
| Sin cañón + carta CAÑÓN | genérico 20 mm | 9 | 1 | 3,125 | 0 | 1 | 2 | como hoy |

El **daño por segundo** (cad × daño): A-4 = 9; jets de 30 mm = 11,2 (un poco más, en ráfagas más cortas);
Pucará = 9,8 repartido; MB-339/Pampa = 9,6. Nadie queda muy arriba ni muy abajo: **es el estilo el que cambia, no la
fuerza**. Hoy el 30 mm contra aviones pega como el 20 mm; con esto un Harrier cae con menos balas del Dagger. Ese cambio
de balance es real y hay que jugarlo.

## 6 · Las cartas como multiplicadores (mismos nombres, mismos precios)

| Carta | Multiplica | Look y sonido (VISUALES) |
|---|---|---|
| METRALLA DE PLATA | cad ×2 | trazadora más larga y caliente, fogonazo ×1,35, el sonido de PLATA sobre el `sfx` del arma |
| METRALLA DE ORO | cad ×3,5, 1 s de giro | trazadora al blanco, fogonazo ×1,75, el giro de ORO |
| CINTA LARGA / ENTERA | cinta ×1,5 / ×2 | — (o un tic de cinta en el HUD, a decidir) |
| BALA PERFORANTE I / II | daño ×1,5 / ×2; calor +7,5 % / +15 % | trazadora más gruesa, impacto con chispa más grande, estampido más grave |
| Falla LEVE / MEDIA / TOTAL | calor ×1,5 / cad ×0,5 y una boca / mudo | como hoy |

En el A-4 los números quedan **idénticos a hoy** (9 → 18 → 31,5; 3,125 → 4,7 → 6,25). En un Dagger la PLATA da 14 y el
ORO 24,5.

⚠ La METRALLA DE ORO dice "¡seis caños girando!" (una gatling). En un Dagger no es histórico; es carta y es del autor.

## 7 · Costo

- **Lógica y datos** (CANONES por tipo + `armas` en planes.js, flight.js lee base × carta, collision lee el daño por avión,
  `CALIBRE_AVION` sale, el Hércules se muda, la ficha del selector muestra el arma): **~medio día**.
- **Números y pruebas** (unit tests de los multiplicadores; el A-4 idéntico a hoy medido en Node; regresión):
  **~medio día**.
- **VISUALES**: bocas por avión desde Blender + look y sonido por tipo de arma — lo estiman ellos.
- **Fuera de alcance** salvo pedido: ARENA y LAS ISLAS tienen su propia cadencia (`SHOT_CD`); se pueden sumar después
  (~medio día más).

## 8 · Preguntas para el autor

1. ¿Los números ⚠ alcanzan como "de juego", o se le pide a INVESTIGACIÓN la cadencia y la munición reales de cada arma
   antes de construir?
2. **Munición**: el A-4 tenía 100 tiros por cañón (verificado). ¿Se suma un contador de tiros por salida (y la CINTA
   pasa a dar más tiros), o se queda el calor como único límite, como hoy?
3. ¿El 30 mm también pega más contra aviones (cambia el balance del Dagger contra los Harrier), o solo contra el buque,
   como hoy?
4. El cañón del Hércules no tiene fuente. ¿Queda como está?
5. ¿Escuadrillas mixtas (§9): cartas por escuadrilla (recomendado) o por avión?

## 9 · Escuadrillas MIXTAS (agregado del autor, 17/12)

Pedido: que cada avión de la escuadrilla pueda ser de otro tipo, y que el cañón (y lo demás) salga **del tipo del que
vuela ahora**: el que entra después de un relevo, los numerales, las escoltas de la IA (los Mirage del Perú). No de
`selPlane`.

**Cómo está hoy (relevado):** la escuadrilla es **siempre de un solo tipo**.
- `selPlane` (el elegido en el menú) decide todo: 61 lecturas en game.js, y además render/squad.js (formación, caído,
  señas, la Chancha), plane.js, wingmv.js, persec.js, pasada.js, arena.js y menus.js.
- `run.flota[n]` (systems/squad.js) es la ficha de cada numeral: combustible, tanque, integridad, escudo, bombas,
  chafitas. **No tiene tipo de avión.**
- El libro de vuelo ya sabe el tipo de cada chapa (`aviones[].plane` en libro_vuelo.js), pero `libroRoster()` **filtra
  a propósito** las chapas del mismo tipo ("un Super Étendard no lleva la placa de un A-4C").
- Las ráfagas de los compañeros (`rafagaCompa`, game.js) usan la cadencia de TU metralla.

**Lo que necesita:**
1. **Un tipo por numeral**: `run.tipos[n]` (clave de planes.js), fijo toda la corrida y aparte de `run.flota` (la
   ficha se borra mientras el numeral vuela). Lo llena el roster: el libro con el `plane` de cada chapa, la campaña
   con un `tipos` por misión, los modos sueltos con el elegido repetido (como hoy). Un accesor `squad.tipoDe(i)` y
   `avionAlMando()` reemplazan a `selPlane` donde hay un numeral.
2. **Al cambiar de piloto o en el relevo**, `ponerFicha` también cambia lo que es DEL TIPO: el cañón (`run.canon`,
   calibre), el perfil de vuelo (perfiles.js: mach, rolido, esquive, maniobras), `vuelo` (velocidad, aceleración), la
   carga máxima (`mslMax`: el Hércules lleva 12 bombas), las fallas (`fallasK`) y el frío.
3. **Los compañeros y las escoltas** tiran con el arma de SU tipo: `rafagaCompa` lee `tipoDe(i)`; las escoltas de la
   IA (los Mirage del Perú) traen su tipo en el puesto.
4. **Render**: formación, caído y señas dibujan la hoja de cada numeral, no una para todos. Hay que precargar las hojas
   de todos los tipos de la corrida (hoy se carga una sola).
5. **HUD, la columna de la escuadrilla**: hoy el mismo avioncito para todos. Mixto pide un icono por tipo (VISUALES).

**Las cartas, dos opciones:**
- **(A) Por escuadrilla (recomendada):** las cartas son de la corrida, como hoy; multiplican la base del tipo que vuela.
  PLATA en un A-4 da 18, en un Dagger 14. No cambia el banco, la tienda ni el guardado. Costo extra: ninguno.
- **(B) Por avión:** cada numeral con sus cartas. Cambia el banco (a quién se la das), la tienda, el guardado, el
  HUD y el relevo. Es otro proyecto: **2–3 días** más, y suma una decisión en cada carta.

**Costo y riesgo:**

| Parte | Costo | Riesgo |
|---|---|---|
| `tipos` por numeral + `tipoDe` (todos iguales: no cambia nada) | ½ día | bajo |
| Relevo/cambio de piloto cambia cañón, perfil, vuelo y carga | 1 día | **medio**: física distinta a mitad de vuelo; la regresión del relevo y del Exocet r5 lo cubre en parte |
| Compañeros y escoltas con su arma | ½ día | bajo |
| Render por numeral + precarga de hojas | 1 día | **medio**: 61 `selPlane` en game.js; memoria de hojas de 2–3 tipos |
| Libro: dejar de filtrar chapas por tipo | ¼ día | bajo, pero cambia escuadrillas que hoy salen todas iguales |
| HUD icono por tipo | ¼ día mío + VISUALES | bajo |
| **Total escuadrilla mixta (cartas A)** | **~3½ días**, aparte del cañón por avión (~1 día) | |

**Orden propuesto:** primero el cañón por tipo leyendo `tipoDe()` desde el día uno (con todos iguales no cambia
nada); después el relevo que cambia de tipo; al final el render y el HUD. Así cada paso se puede probar y commitear
solo.

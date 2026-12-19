# PIRUETAS — las maniobras de combate

Las piruetas son los "poderes" de RASANTE: **trece** maniobras reales de caza que se ejecutan con
un **combo de 3 o 4 toques direccionales**, al estilo de un juego de pelea. Mientras dura la maniobra
**el avión no se controla** — salvo el eje que cada una deja libre.

> **Cada mano tiene su familia.** Lo que **rola** se pide con el **stick derecho** —el mismo que hace
> girar el horizonte— y lo que **zigzaguea** se queda en el **izquierdo**, el que esquiva. No es
> decoración: los toques de combo *son* las teclas de volar, así que tener los rolidos en el stick
> izquierdo garantizaba que `←←←` saliera solo tratando de pasar entre dos obstáculos.
>
> En las tablas, `⟳` marca un toque de la mano **derecha**; sin marca, la **izquierda**.
>
> En teclado, `W A S D` es **siempre** el stick izquierdo. El "stick derecho" son las **flechas**; con
> la mano en el mouse, **Q E** también rolan, y tocar una flecha vuelve sola a la configuración de teclado.
> Las tres que salen con **cualquier mano**: el TONEL, el TONEL BARRIL y la G SOSTENIDA.
>
> **DESCENSO** y **DEBAJO DEL RADAR**: ↓ (o el stick derecho abajo, sin REGULADOR) es la mira de la bomba.
> Se mantiene 0,6 s, se **suelta** y se dan dos toques seguidos de abajo. Con la mira puesta picar no hace
> nada raro, y si en esa mira soltaste algo, no queda armado (`src/core/mirada.js`).
>
> El menú (CONTROLES → PIRUETAS) dibuja cada combo desde `COMBO` (`src/data/moves.js`), con la mano de cada
> toque; `tools/unit.js` comprueba que lo dibujado lance esa pirueta.

Catálogo (datos): [`src/data/moves.js`](../src/data/moves.js) ·
Ejecución (cinemática): [`src/systems/moves.js`](../src/systems/moves.js) ·
Detector de combos: [`src/core/input.js`](../src/core/input.js) ·
Resolución del par → maniobra: `combo` en [`src/game.js`](../src/game.js)

---

## ⚠️ Lo primero: "ALTO" y "BAJO" son la ALTURA DEL AVIÓN

Cuatro maniobras comparten combo con otra. Cuál sale **no depende de cómo apretás las teclas**:
depende de **a qué altura viene volando el avión en ese momento**.

> **`↓↓ alto` NO significa "abajo, abajo, y después arriba".**
> Significa: **apretar `↓↓` estando el avión en posición ALTA.**
>
> El combo es siempre el mismo — dos toques `↓`. Lo que cambia el resultado es tu **altitud**.

Es a propósito: el juego elige la maniobra que *tiene sentido donde estás*. Si venís alto y
apretás `↓↓`, lo que querés es **bajar rápido** (Split-S). Si ya venís a ras y apretás `↓↓`,
bajar no es una opción — lo que querés es **pegarte al terreno** (Terrain Masking).

### Los dos umbrales

| combo | umbral | por encima | por debajo |
|---|---|---|---|
| `↓↓` | **18 m** | **SPLIT-S** (hay cielo abajo para picar) | **TERRAIN MASKING** (ya estás bajo: pegate más) |
| `↑↑` | **14 m** | **HIGH YO-YO** (ya tenés altura: colgate arriba) | **POP-UP** (salís de rasante hacia arriba) |

Son umbrales **distintos** porque responden preguntas distintas: `↓↓` pregunta *"¿tengo aire
debajo para tirarme?"* y `↑↑` pregunta *"¿estoy lo bastante bajo como para que trepar sea la
jugada?"*. Viven en `MV_HI` / `MV_LO` (`src/data/moves.js`).

**Referencia de alturas** (el multiplicador del HUD te la dice sin mirar el altímetro):

| altura | multiplicador | qué sale con `↓↓` | qué sale con `↑↑` |
|---|---|---|---|
| 0 – 4.5 m | **×10** (rasante) | TERRAIN MASKING | POP-UP |
| 4.5 – 9 m | ×5 | TERRAIN MASKING | POP-UP |
| 9 – 14 m | ×2 | TERRAIN MASKING | POP-UP |
| 14 – 18 m | ×2 / ×1 | TERRAIN MASKING | **HIGH YO-YO** |
| 18 m – techo (68 m) | ×1 | **SPLIT-S** | HIGH YO-YO |

Regla práctica: **si el HUD marca ×10 o ×5, estás BAJO.** Si marca ×1, estás ALTO.

---

## Tabla de maniobras

`steer` = el único eje que seguís controlando durante la maniobra, a **media palanca** (estás
comprometido en la maniobra, no paseando). `perfil fino` = el avión pone las alas de canto: el
hitbox se encoge y el roce paga **+250** en vez de +75.

| combo | maniobra | dur. | controlás | dispara | turbo | perfil fino | qué hace |
|---|---|---|---|---|---|---|---|
| ⟳`←←←` / ⟳`→→→` | **BARREL ROLL** (tonel) | 0.55 s | — | ✔ | ✗ | ✔ | Tonel completo con dash lateral. La pirueta original del juego |
| `↑↓↓` **alto** | **SPLIT-S** | 1.15 s | lateral | ✔ | ✗ | ✔ | Medio tonel invertido + picada fuerte. **Gana velocidad**. Salida vertical hacia abajo |
| `↑↓↓` **bajo** | **TERRAIN MASKING** | 1.6 s | lateral | ✔ | ✔ | ✗ | Se clava a ras y se queda. **Congela el roce** y **descarga el radar enemigo** |
| `↓↑↑` **bajo** | **POP-UP** | 0.8 s | lateral | ✔ | ✗ | ✗ | Trepada brusca de ataque desde rasante |
| `↓↑↑` **alto** / `↑↓↑` | **HIGH YO-YO** | 1.0 s | lateral | ✔ | ✗ | ✗ | Sube, cuelga y recae sobre la misma altura. **Sangra velocidad** |
| `↓↑↓` | **LOW YO-YO** | 1.0 s | lateral | ✔ | ✔ | ✗ | Pica y remonta. **La que más acelera** (+35%) — altura convertida en velocidad |
| `↓←←` / `↓→→` | **BREAK TURN** | 0.7 s | vertical | ✔ | ✗ | ✔ | Viraje quebrado: tirón lateral violento hacia el 2º toque, banqueo a fondo |
| `←→←` / `→←→` | **S-TURN** | 1.1 s | vertical | ✔ | ✗ | ✔ | Se abre a un lado y **vuelve al carril**. Arranca hacia el 2º toque |
| `↑←→` / `↑→←` | **JINK** | 0.85 s | **nada** | ✔ | ✗ | ✔ | 4 quiebres laterales alternados e impredecibles. Rumbo fuera de tu control. **Amplitud según tu velocidad** |
| ⟳`↓→↑←` / ⟳`↓←↑→` | **TONEL BARRIL** | 1.4 s | **nada** | ✔ | ✗ | ✔ | La **O grande**: se abre, sube 18 m, pasa **boca arriba** por el techo del círculo y vuelve al punto exacto de partida, rolando 360° |
| `↑→↑→→` / `↑←↑←←` | **G SOSTENIDA** | 2.6 s | **nada** | ✗ | ✗ | ✔ | Con cualquier mano. Levanta la trompa a medio freno, hace una **C** hacia el lado del combo y vuelve a su carril. **Sangra velocidad** y cuesta 8 % de combustible; es la que más chance da de que un misil te pierda |
| ⟳`←` `↓` ⟳`→` / ⟳`→` `↓` ⟳`←` | **TIRABUZÓN** | 1.0 s | **nada** | ✔ | ✔ | ✔ | Rola 360° **sobre su propio eje** picando derecho. Se va hacia el lado que rola (la mitad que el Split-S). Gana velocidad |
| ⟳`↓`+`↓↓` | **TERRAIN MASKING** | 1.6 s | lateral | ✔ | ✔ | ✗ | El rasante **pedido a propósito**, sin depender de a qué altura venías |
| ⟳`↑`+`↑↑` **lejos** | **ASCENSO** | 1.2 s | lateral | ✔ | ✔ | ✗ | Trepa y **se queda** en el techo del radar (20 m): lo más alto que podés estar sin que te pinten |
| ⟳`↑`+`↑↑` **pegado** | **SOBRE EL RADAR** | 2.0 s | lateral | ✔ | ✔ | ✗ | Solo si ya estás a 16 m o más: **cruza el techo** y te lleva al de vuelo (68 m). Ya expuesto |

**Cooldown compartido: 1.15 s** entre cualquier pirueta y la siguiente (incluido el tonel). No se
encadenan.

### Ninguna se hace con dos toques — y es a propósito

Antes **los 16 pares posibles estaban ocupados**: no existía forma de tocar dos direcciones
seguidas sin ejecutar algo. Y como las teclas de combo **son las de volar**, el avión parecía
manejarse solo:

| lo que hacías volando normal | lo que disparaba |
|---|---|
| bombear gas `↑ ↑` | HIGH YO-YO / POP-UP |
| esquivar y volver `← →` | S-TURN |
| picar y corregir `↓ ←` | BREAK TURN |

Con un mínimo de **tres** toques el vuelo normal ya no produce secuencias completas. Y **ninguna
maniobra usa repetición vertical**, así que bombear gas (`↑↑↑↑↑`) no puede disparar nada — el caso
más molesto queda descartado por construcción.

### Las secuencias dibujan la maniobra

| secuencia | por qué |
|---|---|
| `↓→↑←` | la **vuelta completa** del tonel barril: es una O |
| ⟳`←` `↓` ⟳`→` | el tirabuzón **pica con una mano y rola con la otra** |
| ⟳`↑`+`↑↑` | mirás hacia donde vas a ir y **empujás dos veces para allá** |
| `↑↓↑` | el yo-yo alto sube, pica y vuelve a subir |
| `↓←←` | picar y **empujar dos veces** al mismo lado: el quiebre |

> **Regla de diseño**: ninguna secuencia puede ser **prefijo** de otra, o la corta dispararía antes
> de que la larga se complete. El caso inverso —una corta que es el *final* de una larga, como
> `←←` dentro de `↓←←`— lo resuelve la **coincidencia por sufijo más largo** del detector.

---

## Cómo se ejecutan

**Ventana del combo: 0.28 s** entre cada toque y el siguiente. Es corta a propósito: los pares
toques usan las mismas teclas que volar, y con esa ventana solo una secuencia intencional se
completa.

- **Teclado:** `A` `D` `W` `S` para la mano que esquiva; `←` `→` (o `Q` `E`) y `↑` `↓` (o `R` `F`)
  para la que rola. Solo pulsaciones **frescas** — el auto-repeat de una tecla sostenida no cuenta.
- **Joystick:** el mismo detector. Cuenta el **flanco** de cada dirección: cruceta, o *flicks* de
  cualquiera de los dos sticks cruzando la zona muerta.

> **Con el gas sostenido, los combos que empiezan con `↑` no salen.** El `↑` que ya tenés apretado
> llega como auto-repeat y se filtra. Soltá el gas un instante, hacé el combo, y volvé a dar gas.
> Es consistente con cómo se comporta un teclado real y no se considera un bug.

Al disparar una maniobra, su **nombre aparece sobre el velocímetro** y suena la ráfaga de aire.

**Se pueden apagar**: OPCIONES → fila **PIRUETAS: SI / NO**. El tonel (⟳`←←←` / ⟳`→→→`) queda
siempre: es la mecánica original del juego, no una pirueta nueva.

---

## Notas de diseño

**Por qué no se controla el avión.** Son "poderes" con compromiso: elegís la maniobra y la bancás.
El eje libre existe para que no se sienta una cinemática — podés corregir *dentro* de la maniobra,
pero no cancelarla.

**Se dispara en TODAS.** Incluso invertido: el cañón está montado en las alas y la puntería del
juego (mira libre con el mouse, o auto-apuntado) no depende de para dónde mire la panza. Las
piruetas sirven para **atacar**, no solo para esquivar.

> El Split-S llegó a tener el disparo bloqueado y era una incoherencia: el tonel clásico —que el
> jugador vive como *la misma cosa*, dar vuelta el avión— siempre había dejado disparar. El flag
> `fire` del catálogo sigue existiendo por si alguna maniobra futura sí necesita bloquearlo.

**El turbo sí es selectivo**: solo entra donde la maniobra es *de energía* (Low Yo-Yo y Terrain
Masking). En las demás el acelerador queda cortado.

**Economía de energía.** Las maniobras no son gratis y el intercambio es el del juego (altura ↔
velocidad):

| maniobra | efecto sobre la velocidad | medido desde 62 |
|---|---|---|
| **Low Yo-Yo** | `+34/s` modulado por la campana de la maniobra | **+35%** (62 → 84) |
| **Split-S** | `+26/s` durante la fase de picada | **+21%** (62 → 75) |
| **Break Turn** | `−16%/s` | ~62 → 55 |
| **High Yo-Yo** | `−14%/s` | ~62 → 54 |
| **Pop-Up** | `−10%/s` | ~62 → 57 |
| S-Turn · Jink · Terrain Masking | neutras | — |

(Los números medidos salen de simular cada maniobra aislada partiendo de `spd = 62`.)

> 📄 Hay una **propuesta** para que las piruetas de picada aporten más velocidad con turbo y sirvan
> para escalar los futuros escalones MACH: [VELOCIDAD_MACH.md §8](VELOCIDAD_MACH.md#8-aporte-de-velocidad-de-las-piruetas).
> Sin implementar.

**El Jink escala con la velocidad.** Sus cuatro quiebres no clavan la velocidad lateral: la
persiguen con aceleración limitada, así el gesto queda continuo (el salto de `vx` por cuadro bajó
de 93 a 8 u/s) y se lee como un latigazo en vez de un corte. Amplitud y autoridad salen de
`run.spd`, de modo que el barrido lateral crece con lo rápido que venías —7 u de barrido a 40 u/s,
12 a 110— mientras el *ritmo* de la maniobra no cambia.

**Las tres de rolido son distintas a propósito.** Se parecen al mirarlas, pero resuelven cosas
diferentes, y esa es la razón de que convivan:

| maniobra | trayectoria | para qué sirve |
|---|---|---|
| **Tonel** (`←←`) | rola en el lugar **con un dash lateral** | esquive rápido de costado |
| **Tirabuzón** (`←↓`) | rola **sin moverse de su carril**, picando | ganar velocidad sin ceder el carril |
| **Tonel barril** (`←↑`) | rola describiendo un **círculo** de 9 m de radio | esquivar en dos ejes y volver al mismo punto |

El tonel del juego es, en rigor, un *aileron roll*; el **tonel barril** es el barrel roll de
verdad — un círculo, no un giro en el eje. Ahora están los dos.

**La salida del Split-S es más lenta que la entrada.** Al enderezarse desde panza arriba, el medio
tonel de salida tarda el 38 % de la maniobra contra el 28 % de la entrada. Antes era al revés
—0,14 s de salida contra 0,28 s de entrada— y el avión se daba vuelta al doble de velocidad de la
que se había invertido: el enderezado se leía como un tirón. Las dos medias vueltas usan
*smoothstep*, así la velocidad angular arranca y termina en cero en vez de cortarse de golpe. El
pico pasó de **22 a 10,8 rad/s**.

**El sprite.** Las poses empinadas salen de la **hoja 2** de cada avión (`sheet2.png`: 9 alabeos ×
2 filas de cabeceo ±32°) — el ±14° de la hoja base es cabeceo de crucero y una maniobra brusca
tiene que *verse* brusca. El Split-S además **invierte el sprite** por rotación en pantalla: se ve
el avión panza arriba picando. La hoja 2 es opcional: el build web la descarta y el render cae a
las filas normales de la hoja base — la maniobra se juega igual, solo pierde pose.

## ⏳ Pendiente de revisión del autor — la maniobra temprana contra el misil de cola (26/11/2026)

**Hoy (provisorio):** `AIM9.COLA_SIEMPRE = true` (`src/data/tuning.js`). Cualquier pirueta pierde al Sidewinder de
atrás en **cualquier momento** de la persecución, desde que sale hasta que te alcanza (`core/aim9.js` `pasoCola`).
Vale en todo el juego, no solo en el tutorial. El grito de ¡AHORA! sigue saliendo al entrar en la zona, como aviso.

**Antes:** la pirueta solo servía con el misil **en la zona** (`COLA_ZONA` = el último 38% del camino, ~1,2 s de
`COLA_T` 3,2 s). La hecha antes ("la maniobra temprana") no servía: el misil todavía corregía.

**Pedido del autor:** "cualquier pirueta hecha dentro del margen de los segundos que tarda el misil en darte" — y después,
"la maniobra temprana dejame revisarla, anotala como pendiente de revisión… quizá volvemos a eso".

**Para volver a la regla vieja:** `COLA_SIEMPRE: false`. La prueba de `tools/unit.js` («sidewinder de atras: la maniobra
temprana…») sigue a la llave sola. Ojo: si se vuelve, el tutorial (etapa 2, `TUT2_MISIL_COLA`) ya no explica el grito
—"Tenés otro misil detrás… ¡Hacé otra pirueta para esquivarlo!"— y habría que volver a decir que se espera el ¡AHORA!.

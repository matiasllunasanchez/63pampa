# Inventario de carteles (pila de arriba a la derecha)

Relevado del árbol de trabajo el 16/12/2026 (incluye lo no commiteado). Fuera del tutorial.

## Cómo funciona la pila

- **Dónde:** arriba a la derecha, alineada al borde (`VOZ_DER`, y = 21 en diseño 320×180). Con el panel de DESTREZA a la vista arranca debajo de él. En la cabina va abajo, centrada. (`src/render/hud.js` drawCartel / drawUnCartel)
- **Cuántos a la vez:** 2 cajas, o 2 renglones (un cartel con segunda línea cuenta como 2). Si entra uno más, sale el más viejo que no esté sostenido (`recortar`, `src/core/cartel.js`).
- **Repetidos:** si ya está el mismo texto **con el mismo subtítulo**, no se duplica: se renueva su reloj. Con otro subtítulo sí entra como caja nueva.
- **Duración:**
  - normal: 0,22 entra + 2,2 queda + 0,28 sale = **≈2,7 s**;
  - **≈3,5 s** cuando están prendidas las islas (`carteles.queda = 3`, LAS ISLAS y el mar abierto de la búsqueda del libro), salvo en la cabina;
  - **sostenido:** mientras dura la causa, y ≈1 s + 0,28 s de salida después (`cartelSostenido`).
- **Alerta** (`{ alerta: true }`): late en su color, con borde doble y flechas que titilan.
- **`popup()` también cae en la pila:** un texto suelto que no sea puntaje (sin "+N"), lanzado en estado `play` o `takeoff` y sin `enMundo`, va a la pila con el mismo estilo (`src/core/fx.js:115`). Los "TEXTO +N" van al marcador de puntos, no a la pila. En ARENA, PASADAS y PULSO los popups siguen en su propia pantalla.

Colores: `P.warn` = naranja de aviso, `P.accent` = acento, `P.dim` = gris apagado. Los hex van tal cual.

---

## Todos los modos de vuelo (pasillo)

> 17/12: sin nombres en la columna de la escuadrilla ni en sus lengüetas (DERRIBADO, VUELVE A LA BASE, REPARADO Y LISTO): arriba de la columna va el indicativo dibujado (halcón, cauquén, zonda, perro, gato, libra) y cada fila lleva su número en el avión. En el relevo, los numerales sin nombre entran con su apellido, no HALCÓN N.
> 17/12: AMENAZA {n} · MÁS ENEMIGOS y AMENAZA MÁXIMA ya no son carteles: el número nuevo late en rojo en la placa AMENAZA y debajo sale la pestaña MÁS ENEMIGOS (en el tope, AMENAZA MÁXIMA) — ver la fila de la placa.
> 17/12: los avisos de un avión de la escuadrilla (a la base, volvió, sus fallas, esquirla, último avión, rescate) salen como lengüeta de SU fila en la columna, no en la pila; con un solo avión, cartel. {n} CON FALLAS VUELVEN A LA BASE se fue: cada uno lo dice en su fila.
> 17/12: DESPEGANDO / TAKING OFF y SAL EN EL PARABRISAS se sacaron en todos los modos (el autor: no aportaban nada; la sal se sigue viendo en el vidrio).

Se arman sin condición de modo. Cada fila aclara la condición de juego.

| Texto (ES) | EN | Qué lo dispara | Duración | Archivo |
|---|---|---|---|---|
| SIN PISTA - A LA CABECERA | OUT OF RUNWAY - BACK TO THE THRESHOLD | Se terminó la pista sin levantar (no pasa con gas REGULADOR) | 2,7 s, naranja | game.js:8522 |
| BANCO DE NIEBLA | FOG BANK | Entrar a un banco de niebla (una vez por banco) | 2,7 s, naranja | game.js:9077 |
| ENGELAMIENTO / HIELO EN LAS ALAS: BUSCÁ AIRE MÁS CALIENTE | ICING / ICE ON THE WINGS: FIND WARMER AIR | Hielo > 25 % (alerta > 60 %). También en LAS ISLAS | sostenido | frio.js:37 |
| EYECTATE / SIN NAFTA (con las teclas dibujadas) | EJECT / OUT OF FUEL | Tanque seco: el avión planea cayendo | sostenido, alerta | game.js:7509 |
| ! TE DETECTÓ EL RADAR ! / TE DISPARAN DESDE EL BUQUE (en las islas: TE DISPARAN) | ! RADAR HAS YOU ! / THE SHIP IS FIRING AT YOU (THEY ARE FIRING AT YOU) | Primera vez en la corrida que la barra de detección se llena (oleada de Sea Dart) | 2,7 s, naranja | flight.js:1142 |
| CHAFITAS / {n} MISIL(ES) DETRÁS DE LA NUBE · ¡ABAJO, YA! — BAJÁ DEL RADAR · QUEDAN {n} | CHAFITAS / … | Tirar chafitas (el subtítulo cambia según el caso) | 2,7 s | game.js:1921 |
| SIN CHAFITAS | NO CHAFITAS LEFT | Tecla de chafitas sin carga | 2,7 s, gris | game.js:1904 |
| TE PERDIERON / EN SU RADAR EXPLOTASTE — SIGILO | THEY LOST YOU / ON THEIR SCOPE YOU BLEW UP — STEALTH | Las chafitas dejaron al radar sin rastro: se borran las alarmas | 2,7 s | game.js:9804 |
| TANQUES FUERA o TANQUE CENTRAL FUERA / +{v}% VELOCIDAD · IBAN CON COMBUSTIBLE: {l} LITROS AL MAR | TANKS AWAY / CENTER TANK AWAY / … | Soltar los tanques | 2,7 s | game.js:1689 |
| NO QUEDAN TANQUES | NO TANKS LEFT | Tecla de tanques sin tanques | 2,7 s, gris | game.js:1666 |
| AL RAS NO / EL ALA DELTA PIERDE ENERGÍA EN GIRO CERRADO: SUBÍ | NOT THIS LOW / … | Pirueta de giro cerrado al ras con un avión que no la hace ahí (`frenaAlRas`) | 2,7 s, cada 3 s como máximo | game.js:6149 |
| TIEMPO REAL | REAL TIME | Se apaga el MOMENTUM (cámara lenta) | 2,7 s | game.js:7050 |
| CÁMARA EN PRIMERA PERSONA · PRÓXIMAMENTE | FIRST-PERSON CAMERA · COMING SOON | Tecla de cámara en una build que no es DEV ni FULL | 2,7 s, gris | game.js:7005 |
| CABINA / TERCERA | COCKPIT / THIRD PERSON | Tecla de cámara en DEV o FULL | 2,7 s | game.js:7008 |
| ENTRANDO EN RADAR / FUERA DE RADAR | ENTERING RADAR / OUT OF RADAR | Cruzar la línea de alcance del radar (misiones con ruta) o salir del tramo libre del arranque (modos sueltos) | 2,7 s | game.js:9816, 9824 |
| ¡BLANCO EN PANTALLA! | TARGET ON SCOPE! | Radar propio: eco de un buque | 2,7 s, alerta | game.js:13296 |
| ¡HARRIER EN PANTALLA! | HARRIER ON SCOPE! | Radar propio: eco aéreo | 2,7 s, alerta | game.js:13297 |
| EL HORIZONTE LO TAPA / SUBÍ PARA VERLO | BELOW THE HORIZON / CLIMB TO SEE IT | Radar propio: blanco bajo el horizonte | 2,7 s | game.js:13300 |
| RASANTE · {s} S · {n} ROCES / MEJOR CADENA ×{c} | LOW PASS · {s} S · {n} NEAR MISSES / BEST CHAIN ×{c} | Termina una corrida libre del poder RASANTE de más de 2 s (no en ARENA ni PASADAS) | 2,7 s, verde | game.js:13270 |
| ! ÚLTIMO AVIÓN ! | ! LAST AIRCRAFT ! | Toma el mando el último avión tras un relevo | **lengüeta en la fila de ese avión** (17/12), 2,7 s, naranja | game.js:9609 (y 9586/9593/9600) |
| Frase de la causa (p. ej. "Te alcanzó un misil", "Impactaste el mar") | "A missile hit you", … | Relevo tras un derribo: la frase `death_*` de la causa. No sale si fue errar la suelta | 2,7 s, naranja | game.js:8311 |
| -{n} PUNTOS | -{n} POINTS | Pena por morir con puntaje > 0 (vía `popup`), en el mismo cuadro que la frase de arriba | 2,7 s, naranja | game.js:8308 |
| EYECTADO / PILOTO A SALVO · +{n} PUNTOS | EJECTED / PILOT SAFE · +{n} POINTS | Eyectarse mientras el avión chocado se arrastra | 2,7 s | game.js:8003 |
| TURNO DE {c} | {c} IS UP | Se gastó una pasada (no la suelta) y entra el siguiente | 2,7 s | game.js:8838 |
| ALBATROS / DELFÍN / TONINA | ALBATROSS / DOLPHIN / COMMERSON'S DOLPHIN | Golpe con fauna chica (vía `popup`) | 2,7 s, naranja | fauna.js:239 |
| +COMB | +FUEL | Agarrar un bidón de combustible (vía `popup`: no lleva número, así que no es puntaje) | 2,7 s | collision.js:437 |

## POR LA PATRIA y CICLO DE MUERTE (modos sueltos, `suelto()`)

| Texto (ES) | EN | Qué lo dispara | Duración | Archivo |
|---|---|---|---|---|
| {nombre de la carta} / {descripción} | (texto de la carta, traducido) | Elegir una carta en el banco | 2,7 s | game.js:716 |
| KIT DE SUPERVIVENCIA / Lo rescataron: vuelve a la escuadrilla | SURVIVAL KIT / He was rescued: back to the flight | 40 s después de una eyección, con la carta de rescate | **lengüeta en la fila de ese avión** (17/12), 2,7 s | game.js:801 |
| ESCUADRÓN FÉNIX / La oleada se fue detrás del Learjet | ESCUADRÓN FÉNIX (no se traduce) / The wave went after the Learjet | Barra de detección llena con Fénix disponible (`run.fenix`) | 2,7 s | flight.js:1090 |
| {piloto} / {lista de fallas} | {pilot} / … | Entra al mando un avión con fallas (cambio de piloto o despegue) | **lengüeta en la fila de ese avión** (17/12), 2,7 s, naranja | game.js:871 |
| ES EL ÚLTIMO AVIÓN: NO SE PUEDE MANDAR A LA BASE | LAST AIRCRAFT: IT CAN'T GO BACK TO BASE | Pedir "a la base" con un solo avión | **lengüeta en la fila de ese avión** (17/12), 2,7 s, naranja | game.js:881, 909 |
| VUELVE A LA BASE / VUELVE REPARADO EN {s} S | RETURNS TO BASE / BACK, REPAIRED, IN {s} S | Mandar el avión al taller | **lengüeta en la fila de ese avión** (17/12), 2,7 s | game.js:890 |
| NO HAY AVIONES CON FALLAS | NO FAULTY AIRCRAFT | Pedir mandar a todos los fallados y no hay ninguno | 2,7 s, naranja | game.js:909 |
| REPARADO Y LISTO | REPAIRED AND READY | Vuelve un avión del taller | **lengüeta en la fila de ese avión** (17/12), 2,7 s | game.js:963 |
| ¡ESQUIRLA! / {falla} | SHRAPNEL! / … | Una explosión cerca rompe un sistema | **lengüeta en la fila de ese avión** (17/12), 2,7 s, naranja | game.js:972 |
| FALTAN PUNTOS / CUESTA {n} | NOT ENOUGH POINTS / COSTS {n} | Usar algo que cuesta puntos sin tenerlos | 2,7 s, naranja | game.js:982 |
| LA BOMBA NO SE DESPRENDE / LAS BOMBAS NO SE DESPRENDEN | THE BOMB WON'T RELEASE / THE BOMBS WON'T RELEASE | Lanzador con falla (también en LAS ISLAS) | 2,7 s, naranja | game.js:7843 |
| ¡OLA GIGANTE! / SUBÍ — POR ENCIMA DEL RADAR | ROGUE WAVE! / CLIMB — ABOVE THE RADAR | Aparece la ola gigante. Se pide al subir la amenaza con tormenta (no en CICLO, game.js:538) o por el sorteo del entorno de los modos sueltos (game.js:6389) | 2,7 s, alerta | collision.js:198 |

## Solo CICLO DE MUERTE

| Texto (ES) | EN | Qué lo dispara | Duración | Archivo |
|---|---|---|---|---|
| ZONA LIBRE DE RADAR | RADAR-FREE ZONE | Arranca el tramo calmo antes del radar | **pestaña de la placa del radar** (17/12), una línea, 2,7 s, verde | game.js:572 |
| ZONA DE RADAR / SE ACERCA EL BLANCO | RADAR ZONE / TARGET AHEAD | Termina el tramo calmo | 2,7 s, rojo, alerta | game.js:573 |
| NUEVO BLANCO / {buque} | NEW TARGET / {ship} | Se encadena el blanco siguiente | 2,7 s | game.js:7314 |
| FALLASTE — PRÓXIMO BLANCO / {buque} | MISSED — NEXT TARGET / {ship} | Ídem, tras errar | 2,7 s, gris | game.js:7314 |
| PUNTOS PERDIDOS -{n} | POINTS LOST -{n} | Puntos en juego que no se cobraron (vía `popup`) | 2,7 s, gris | blanco.js:352 |
| EL NEPTUNE LO UBICÓ / {buque} · YA PODÉS LANZAR | THE NEPTUNE FOUND IT / {ship} · CLEARED TO LAUNCH | Carta Neptune al entrar a la zona azul (Super Etendard) | 2,7 s, rojo | game.js:3620 |
| ¡EXOCET EN CAMINO! / {buque} | EXOCET AWAY! / {ship} | El Exocet sale directo al casco | 2,7 s, rojo | game.js:3827 |
| ¡EXOCET DESDE TIERRA! / {buque} | EXOCET FROM SHORE! / {ship} | Carta ITB: misil desde la costa | 2,7 s, rojo | game.js:3850 |

## Suelta sobre el buque (CICLO, libro de vuelo, campaña: cuando el clímax es `'suelta'`)

| Texto (ES) | EN | Qué lo dispara | Duración | Archivo |
|---|---|---|---|---|
| ¡LE DISTE! | DIRECT HIT! | Arranca la cámara lenta del impacto | 2,7 s, verde, alerta | game.js:10107 |
| ¡MUY LARGA! / ¡FALLASTE! | WAY LONG! / YOU MISSED! | La bomba pasó larga | 2,7 s, gris, alerta (subtítulo rojo) | game.js:10117 |
| ¡LE ERRASTE! | MISSED IT! | Erraste (si no está ya el ¡MUY LARGA!) | 2,7 s, rojo, alerta | game.js:10121 |
| NO DESPERTÓ / AVERIADO / EXPLOTÓ TARDE / CORTA | DIDN'T ARM / DAMAGED / LATE BLAST / SHORT | Veredicto de la bomba (vía `popup`). HUNDIDO y LARGA no se escriben | 2,7 s | blanco.js:312 |
| {sistema} DAÑADO / {sistema} FUERA | {system} DAMAGED / OUT | Un sistema del buque cambia de estado (vía `popup`) | 2,7 s | blanco.js:110 |
| DEFENSAS DEL BUQUE / FUERA: … DAÑADO: … | SHIP DEFENCES / OUT: … DAMAGED: … | 1,6 a 2,2 s después de otra pasada o de errar, si el buque tiene sistemas rotos | 2,7 s | game.js:1494 (timer 10257) |
| NECESITÁS UNA BOMBA PARA EL BUQUE | YOU NEED A BOMB FOR THE SHIP | Solo queda la bomba del buque y no está a tiro | 2,7 s, naranja | game.js:7849 |
| BOMBA ATASCADA / NO SALE HASTA DESATASCARLA | BOMB JAMMED / IT WON'T DROP UNTIL IT'S FREED | Bomba trabada (cada intento) | 2,7 s, naranja | game.js:7855 |
| ZIGZAGUEA | ZIGZAG | Escape: la artillería de popa tira en "víbora" | 2,7 s, naranja | game.js:10222 |

## Modos con Exocet (CICLO con Super Etendard, libro de vuelo, campaña; lo que el código permita cargar)

| Texto (ES) | EN | Qué lo dispara | Duración | Archivo |
|---|---|---|---|---|
| EXOCET A TIRO / LANZALO CUANDO QUIERAS | EXOCET IN RANGE / LAUNCH WHENEVER YOU WANT | Entra a tiro (una vez; no en la zona del Invincible) | 2,7 s, celeste | game.js:8928 |
| BLANCO UBICADO / {buque} · YA PODÉS LANZAR | TARGET LOCATED / {ship} · CLEARED TO LAUNCH | Buque a la vista, eco del radar o fin de la zona de búsqueda | 2,7 s, rojo | game.js:3768 |
| EXOCET SIN BLANCO / TODAVÍA NO HAY UN BUQUE UBICADO | EXOCET: NO TARGET / NO SHIP LOCATED YET | Tecla del Exocet sin blanco ubicado | 2,7 s, naranja | game.js:3819 |
| EXOCET SIN BLANCO / PRENDÉ EL RADAR EN LA ZONA AZUL | EXOCET: NO TARGET / SWITCH ON THE RADAR IN THE BLUE ZONE | Ídem con radar a bordo (sale **junto** con la de arriba) | 2,7 s, naranja | game.js:4270 |
| EXOCET FUERA DE ALCANCE / A {km} KM · SE SUELTA A 55 KM (30 MILLAS) o ESPERÁ EL AVISO DE HALCÓN 2 | EXOCET OUT OF RANGE / … | Lanzar fuera de alcance (sale **junto** con EXOCET SIN BLANCO) | 2,7 s, naranja | game.js:4284 |
| VOLÁ EL EXOCET / PEGALE AL BUQUE | FLY THE EXOCET / HIT THE SHIP | Exocet pilotado: el misil pasa a tus manos (Super Etendard, fuera de LAS ISLAS) | 2,7 s, rojo | game.js:3921 |
| MUY ALTO: EL RADAR DEL BUQUE TE VE | TOO HIGH: THE SHIP'S RADAR SEES YOU | Exocet pilotado pasa el techo (una vez) | 2,7 s, naranja | game.js:4178 |
| ¡EN EL BLANCO! / PROA · PUENTE · MÁQUINAS · POPA | DEAD ON TARGET! / BOW · BRIDGE · ENGINES · STERN | El Exocet pilotado pega en el casco | 2,7 s | game.js:4194 |
| EL EXOCET ERRÓ | THE EXOCET MISSED | Erra, choca o se queda seco | 2,7 s, naranja | game.js:4199, 4240 |

## Libro de vuelo (HISTORIA)

| Texto (ES) | EN | Qué lo dispara | Duración | Archivo |
|---|---|---|---|---|
| ZONA DE LANZAMIENTO / MIRA DE BOMBA Y SOLTAR: LANZA EL EXOCET | LAUNCH ZONE / … | Se abre la zona de lanzamiento (misión con `lanzamiento`) | 2,7 s, celeste | game.js:3784 |
| El Invincible está por entrar en rango… / ¡En rango! ¡Lanzá el Exocet! / ¡Lanzá ya, que nos pasamos! | … | Las líneas de HALCÓN 2; van a la pila **solo si no hay numeral vivo** que las diga por radio | 2,7 s, celeste | game.js:3778 |
| DESPEJÁ EL CAMINO PARA EL EXOCET | CLEAR THE PATH FOR THE EXOCET | EL INVINCIBLE (A-4C): pasa el Super Etendard | 2,7 s, celeste, alerta | game.js:4427 |
| DESPEJÁ EL CAMINO PARA EL EXOCET / BAJÁ TODO LO QUE SE LE CRUCE | … / SHOOT DOWN ANYTHING THAT CROSSES IT | Arranca la escolta (1,2 s) | 2,7 s, celeste | game.js:4681 |
| ¡ALGO SE LE CRUZA AL EXOCET! | SOMETHING IS CROSSING THE EXOCET! | Primera amenaza al misil (escolta del Exocet pilotado) | 2,7 s, naranja | game.js:4112 |
| ¡TOCARON A UNO! | ONE OF US IS HIT! | Cae un A-4 de la escolta | 2,7 s, naranja | game.js:4157, 4715 |
| ¡EL PORTAAVIONES NOS TIRA! | THE CARRIER IS FIRING AT US! | Escolta cerca del buque | 2,7 s, naranja, alerta | game.js:4643 |
| ¡Le dio! ¡Ahora las bombas! | It hit! Now the bombs! | Impacta el Exocet; a la pila solo sin numeral que lo diga | 2,7 s, celeste | game.js:4636, 4755 |
| ¡EL PORTAAVIONES! / SUBÍ POR ENCIMA O ABRITE A LA PUNTA | THE CARRIER! / CLIMB OVER IT OR BREAK TO THE EDGE | Tras el impacto, el buque se te viene encima | 2,7 s, naranja, alerta | game.js:4637 |
| ZONAS DE BÚSQUEDA / EN CADA ZONA ? SUBÍ Y PRENDÉ EL RADAR… | SEARCH AREAS / … | Llegando a la primera zona (misión con `zonas`) | 2,7 s, celeste, alerta | game.js:3701 |
| BARRIENDO LA ZONA / MÁS ALTO, MÁS CHANCE… · AL RAS NO VE NADA: SUBÍ · EN LAS NUBES NO VE… | SWEEPING THE AREA / … | Radar prendido dentro de una zona sin barrer | sostenido | game.js:3720 |
| SIN CONTACTO / LA ZONA ESTÁ VACÍA · SEGUÍ A LA PRÓXIMA | NO CONTACT / … | Zona descartada | 2,7 s, gris | game.js:3751 |
| ÚLTIMA ZONA DE BÚSQUEDA / SIN CONTACTO ACÁ, DAMOS LA VUELTA UNA VEZ · …SE PIERDE LA MISIÓN | LAST SEARCH AREA / … | Entrás a la última zona | 2,7 s, naranja, alerta | game.js:3703 |
| SIN CONTACTO: DAMOS LA VUELTA / VOLVEMOS HACIA RÍO GRANDE… | NO CONTACT: TURNING BACK / … | Pasaste todas sin contacto (primera vez) | 2,7 s, naranja, alerta | game.js:3715 |
| ENCONTRASTE LA ZONA DEL HUNDIMIENTO (con ✓) | YOU FOUND THE SINKING AREA | Zona hallada, hasta el fundido al mar abierto | sostenido | game.js:3685 |
| ZONA DE BÚSQUEDA / VOLÁ BAJO LAS NUBES · LA NAFTA Y LAS BENGALAS SON CONTADAS | SEARCH AREA / … | Entra al mar abierto de la búsqueda | 3,5 s | game.js:6227 |
| NAFTA JUSTA / TERMINÁ LA BÚSQUEDA: SIN NAFTA EL NEPTUNE CAE | FUEL RUNNING LOW / … | Nafta por debajo del aviso | 3,5 s, alerta | game.js:6250 |
| BARRIENDO LA BENGALA / {n}% | SWEEPING THE FLARE / {n}% | El radar barre una bengala | sostenido | game.js:6257 |
| ¡BALSAS A LAS {h}! / MARCALAS CON HUMO ADENTRO DE LA CÚPULA AZUL | RAFTS AT {h} O'CLOCK! / … | Aparece un grupo de balsas | 3,5 s, verde, alerta | game.js:6259 |
| POSICIÓN INFORMADA / SEGUÍ LAS BENGALAS: HAY MÁS BALSAS | POSITION REPORTED / … | Grupo informado | 3,5 s, verde | game.js:6261 |
| POR ACÁ NO ESTÁN / VAMOS A LA SIGUIENTE BENGALA | THEY ARE NOT HERE / ON TO THE NEXT FLARE | Bengala vacía | 3,5 s, gris | game.js:6262 |
| HUMO SOBRE LAS BALSAS o HUMO LEJOS DE LAS BALSAS / QUEDAN {n} | SMOKE ON THE RAFTS / SMOKE TOO FAR… / {n} LEFT | Cae una bengala de humo | 3,5 s | game.js:6263 |
| SIN MARCADORES | NO MARKERS LEFT | Sin bengalas de humo (evento, o tecla sin humo) | 3,5 s | game.js:6264, 7825 |
| BALSAS MARCADAS / SUBÍ PASANDO LAS NUBES… E INFORMÁ CON EL RADAR | RAFTS MARKED / … | Todas marcadas | 3,5 s, verde, alerta | game.js:6266 |
| EL DESTRUCTOR TE TOMÓ / LOS DESTRUCTORES VAN PARA LAS BALSAS | THE DESTROYER HAS YOU / … | Fin con el destructor | 3,5 s, verde, alerta | game.js:6267 |
| ZONA BARRIDA / NI UN INDICIO · VOLVÉ A RÍO GRANDE | AREA SWEPT / … | Barrido completo sin balsas | 3,5 s, alerta | game.js:6268 |
| TE SALISTE DE LA ZONA / SEGUÍ LA BRÚJULA | YOU LEFT THE AREA / FOLLOW THE COMPASS | Salís de la zona | 3,5 s, naranja | game.js:6269 |
| Consigna de la fase: LANZÁ LA BENGALA DE HUMO COMO UNA BOMBA / ADENTRO DE LA CÚPULA AZUL · QUEDAN {n} — SEGUÍ LAS BENGALAS Y PRENDÉ EL RADAR CERCA / AL LADO DE ALGUNAS HAY BALSAS — VOLVÉ A LA CÚPULA / LA BRÚJULA MARCA DÓNDE ESTÁ — SUBÍ PASANDO LAS NUBES (260 m) / SIN SALIR DE LA CÚPULA AZUL — BARRE LA ZONA BAJO LAS NUBES / SECTORES {n} DE 8 | (equivalentes EN) | La fase de la búsqueda; algunas con las teclas dibujadas | sostenido mientras dure la fase | game.js:6288 |

## LAS ISLAS (sobrevuelo libre)

Todas duran ≈3,5 s fuera de la cabina (2,7 s en la cabina).

| Texto (ES) | EN | Qué lo dispara | Duración | Archivo |
|---|---|---|---|---|
| {clima} / VIENTO DEL OESTE {v} NUDOS · {t} °C | {weather} / WEST WIND {v} KNOTS · {t} °C | Cambia el clima (también en el mar abierto de la búsqueda) | 3,5 s | islas.js:656 |
| MEDIA VUELTA POR ARRIBA / MEDIA VUELTA POR ABAJO / VERTICAL / PICADA VERTICAL | IMMELMANN / SPLIT-S / VERTICAL CLIMB / VERTICAL DIVE | Arranca una maniobra | 3,5 s | islas.js:735 |
| RADAR BRITÁNICO / VOLÁ BAJO: TE VEN ARRIBA DE 20 m | BRITISH RADAR / FLY LOW: THEY SEE YOU ABOVE 20 m | Entrás a una zona de radar británico | 3,5 s, naranja | islas.js:850 |
| ZONA DE RADAR ARGENTINO | ARGENTINE RADAR ZONE | Entrás a zona propia | sostenido ≈3 s en total | islas.js:880 |
| SE VAN LOS HARRIERS / NO SE METEN BAJO NUESTROS ANTIAÉREOS | THE HARRIERS BREAK OFF / … | Los Harriers abandonan | 3,5 s | islas.js:852 |
| HARRIERS ENCIMA / ROMPÉ: TE BUSCAN LA COLA | HARRIERS ON YOU / BREAK: THEY WANT YOUR SIX | Harriers encima | 3,5 s, naranja | islas.js:853 |
| HARRIER DERRIBADO | HARRIER DOWN | Bajás un Harrier (+1500) | 3,5 s | islas.js:854 |
| HARRIERS EN CAMINO / TE VIO EL RADAR · A {d} km | HARRIERS INBOUND / THE RADAR SAW YOU · {d} km | Te vio el radar y salen | 3,5 s, naranja | islas.js:872 |
| LE DISTE A {n} o CAYÓ AL AGUA, AL LADO DE {n} / RASGUÑOS EN EL CASCO · REBOTÓ EN LA CUBIERTA… · ¡ESTALLÓ! · EL EXOCET LE PEGÓ… · ¡ERA NUESTRO! | YOU HIT {n} / IN THE WATER, RIGHT BY {n} / … | Impacto sobre un buque | 3,5 s (alerta salvo balas o cerca) | islas.js:867 |
| {n} SE HUNDE / ¡ERA NUESTRO! | {n} IS SINKING / SHE WAS OURS! | Se hunde un buque | 3,5 s, alerta | islas.js:870 |
| ¡FUEGO AMIGO! / ERA {n} | FRIENDLY FIRE! / IT WAS {n} | Le pegaste a uno propio | 3,5 s, naranja, alerta | islas.js:871 |
| LA BOMBA NO SALIÓ / TRABADA EN EL SOPORTE · VOLVÉ A INTENTAR | THE BOMB DID NOT RELEASE / … | Azar de bomba trabada | 3,5 s, naranja | islas.js:437 |
| BOMBA FUERA | BOMB AWAY | Soltás una bomba | 3,5 s | game.js:7883 |
| EYECCIÓN (con las teclas dibujadas) | EJECTING | Mantener la combinación de eyección con nafta | sostenido, alerta | game.js:10080 |
| EYECTATE / SIN NAFTA | EJECT / OUT OF FUEL | Sin nafta en las islas | sostenido, alerta | game.js:7473 |
| EYECTADO / ZONA NEUTRAL · +{n} PUNTOS · ENTRE LOS NUESTROS · +{n} PUNTOS · TE EYECTASTE · PUNTOS A SALVO | EJECTED / … | Te eyectaste | 3,5 s | game.js:7428 |
| ARRANQUE EN FRÍO o AVIÓN CON FALLAS / {fallas} | COLD START / FAULTY AIRCRAFT | Arranque en frío al empezar (también en el mar abierto del libro) | 3,5 s, naranja | game.js:8947 |
| EL EXOCET SE PERDIÓ / MAL CARGADO: SE FUE AL MAR | THE EXOCET WAS LOST / BAD DATA: IT WENT INTO THE SEA | Falla el Pulso del Exocet en las islas | 3,5 s, naranja | game.js:9329 |
| DESDE ARRIBA / DE ATRÁS / CABINA | TOP VIEW / CHASE VIEW / COCKPIT | Cambiar la vista | 3,5 s | game.js:7000 |
| ZOOM {n}/3 | (no se traduce) | Zoom en la vista de arriba (reemplaza al anterior) | 3,5 s | game.js:6988 |
| TE FALTAN {n} PUNTOS | YOU NEED {n} MORE POINTS | Tienda de la BAM Malvinas (al aterrizar): no alcanza | 3,5 s, naranja | game.js:693 |
| {carta} / -{n} PUNTOS | {card} / -{n} POINTS | Tienda: comprar | 3,5 s | game.js:700 |
| OBJETIVO DESTRUIDO / MISIÓN CUMPLIDA | TARGET DESTROYED / MISSION ACCOMPLISHED | La bomba pega en el objetivo de las islas. Modo: no determinado (condición: un objetivo colocado; en el modo libre no se coloca uno solo) | 3,5 s | islas.js:456 |

## VIENTOS DEL ATLÁNTICO (PAZ / DESTREZA), ARENA, PASADAS, PERSECUCIÓN

- **VIENTOS:** no tiene carteles propios. Le llegan los de "Todos los modos de vuelo" (niebla, sal, hielo, despegue, etc.). Corre como `cycle` con `S.test`, así que **no** le tocan los de modos sueltos.
- **ARENA y PASADAS:** sus textos son `popup` en su propia pantalla, no la pila. Lo único que se apila es `! ÚLTIMO AVIÓN !` al volver a un clímax (game.js:9586–9600). No verifiqué si esas pantallas dibujan la pila.
- **PERSECUCIÓN:** nada propio. `Cayó el líder` (game.js:10393) solo lo dispara la sonda de desarrollo `__pscaer`.

## Solo DEV / herramientas o sin camino en juego

| Texto (ES) | EN | Qué lo dispara | Archivo |
|---|---|---|---|
| OBJETIVO MARCADO / {punto} · OBJETIVO BORRADO | TARGET MARKED / TARGET CLEARED | Mapa de la pausa, solo con `RASANTE_DEV` | game.js:3102, 3108 |
| OBJETIVO: BASE COSTERA / SEGUÍ LA BRÚJULA | TARGET: COASTAL BASE / FOLLOW THE COMPASS | Islas sin modo libre, sin mar y sin tutorial (PRUEBAS) | islas.js:266 |
| {pista} / MÚSICA EN CAPAS · [N] [M] CAMBIAR | (sin traducir) | SMALL CON MÚSICA (menú DEV) | game.js:2483 |
| TOMA DE MANUAL / EN CASA / LLEGASTE, Y ES LO QUE IMPORTA · TREN ABAJO / TREN ARRIBA | TEXTBOOK LANDING / HOME / … · GEAR DOWN / UP | Aterrizaje: `ATERRIZAJE = false` desde el 18/11, solo la sonda `__aterrizar` | game.js:7378, 7137 |
| CAM {n}× | — | Inalcanzable: en `play`/`takeoff` la rama de la cabina corta antes | game.js:7013 |
| OPCIONES RESTAURADAS | OPTIONS RESTORED | Restaurar opciones (menú; no verifiqué si la pila se ve ahí) | game.js:5853 |
| +{n} ESCUDOS | +{n} SHIELDS | Lo traga el filtro de puntaje de `popup` ("+N"): nunca llega a la pila | game.js:10008 |
| +1s | — | Ídem (RASANTE completo) | flight.js:859 |

## Otras cajas en la misma zona (no pasan por `cartel()`)

| Caja | Texto | Modo | Cuándo / dónde | Archivo |
|---|---|---|---|---|
| **Causa del derribo (roja)** | AL AGUA / CONTRA EL SUELO / SIN NAFTA / CHOQUE CON {cosa} (HELICÓPTERO, BUQUE, ÁRBOL…) / {arma} (MISIL, SIDEWINDER, SEA DART, FUEGO ANTIAÉREO…) — EN: INTO THE SEA / INTO THE GROUND / OUT OF FUEL / COLLIDED WITH {c} / {c} | todos los modos con relevo, y el derribo final | Al perder un avión (no por cambio de piloto, pasada gastada ni suelta errada). Arriba a la derecha en **y = 2**, por encima de la pila, durante el relevo; en el derribo final, los primeros 2 s | hud.js:5681 (cartelMuerte), squad.js:473, game.js:11591, derrotas.js:74 |
| **AMENAZA NV. {n} / MAX** (placa con 5 barras) | THREAT LV. {n} | POR LA PATRIA y CICLO | Siempre. Al subir de nivel el número late (grande, rojo, 0,9 s) y sale la pestaña MÁS ENEMIGOS / MORE ENEMIES (AMENAZA MÁXIMA / MAXIMUM THREAT en el tope), 2,7 s. Borde derecho, y = 4 (PATRIA) o y = 17 (CICLO, debajo de la cinta) | hud.js:4901, 1031 |
| **Panel de DESTREZA** | {puntos} PTS · aro + aros pasados · MEJOR x{racha} | VIENTOS · DESTREZA | Siempre, arriba a la derecha (y = 4, alto 32). La pila arranca debajo | hud.js:351, 371 |
| Caja de voz fija (`VOZ_DER`) | diálogo | **solo tutorial** | Fuera del tutorial la radio va abajo (`drawCharla arriba: libro.tut`, pausa `der = libro.tut`) | game.js:11536, 11745; screens.js:1727, 2117 |

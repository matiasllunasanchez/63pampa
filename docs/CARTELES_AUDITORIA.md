# Auditoría de superposiciones (16/12/2026)

## Arreglado (16/12, sin commitear, con el OK de Matías)

1. **La pila arranca debajo de la placa AMENAZA.** Captura: `despues_1_ciclo_pila_bajo_amenaza.png`. En POR LA PATRIA no cambia nada, porque ahí la placa va más arriba.
2. **La radio de la derecha se apoya arriba del rótulo SECUNDARIA.** Captura: `despues_2_radio_sobre_secundaria.png`.
3. **Tu propia voz sale de arriba de la placa del avión (SKYHAWK)** y ya no la tapa. Captura: `despues_3_voz_propia_sobre_skyhawk.png`. Lo que queda: con la escuadrilla de 8, esa caja tapa ahora los dos últimos lugares de la columna de la escuadrilla mientras dura la línea.
4. **La causa ya no se repite en el relevo.** Se sacó el cartel con la frase larga y queda solo la caja roja de arriba a la derecha. La frase larga sigue en la pantalla final. Captura: `despues_4_relevo_solo_caja_roja.png`.
   - En el relevo y en la pantalla del derribo el HUD no se dibuja, así que la caja roja no se cruza con la placa AMENAZA. Lo comprobé en POR LA PATRIA y en CICLO.

Visto de paso, sin arreglar: en el relevo, los rótulos de la columna de la escuadrilla (CON FALLAS, EN REPARACIÓN) se tapan entre sí un instante mientras cambian.

---


Hice capturas en el juego, en Electron y con el canvas entero, de CICLO DE MUERTE, POR LA PATRIA, VIENTOS PAZ, VIENTOS DESTREZA, LAS ISLAS y el libro de vuelo (salidas r1 y r5). En cada modo:

- vuelo normal;
- dos carteles forzados (uno con alerta y uno sostenido);
- una línea de radio;
- 10 s más de vuelo;
- la muerte.

Las capturas están en `docs/auditoria_ui/`. No toqué nada.

**No auditado:** PERSECUCIÓN, ARENA y PASADAS. Desde la sonda no pude entrar a esos modos (el atajo no los encuentra en el menú rápido). Las capturas que salieron eran de otra pantalla y las descarté.

## Superposiciones vistas en captura

### 1. CICLO DE MUERTE — la placa AMENAZA NV. tapa los carteles

- **Qué se pisa:** la placa de AMENAZA (arriba a la derecha, debajo de la cinta del objetivo) queda encima del primer cartel de la pila. Se ve con ZONA TRANQUILA / RECARGÁ Y RESPIRÁ y con ZONA DE RADAR / SE ACERCA EL BLANCO: el título queda tapado y solo se lee la segunda línea.
- **Capturas:** `1_ciclo_zona_tranquila_bajo_amenaza.png`, `1b_ciclo_zona_de_radar_bajo_amenaza.png`.
- **Por qué:** la pila arranca en y = 21. Según el inventario, que sale de leer el código, la placa en CICLO va en y ≈ 17–26 (esa medida no la verifiqué).
- **Propuesta:** el mismo arreglo que el de DESTREZA. Con la placa a la vista, la pila arranca 3 px debajo de ella.

### 2. La caja de radio (abajo a la derecha) tapa "SECUNDARIA"

- **Qué se pisa:** la caja de la línea de radio, con la carita, se apoya sobre el rótulo SECUNDARIA del arma secundaria y le come la parte de arriba.
- **Dónde:** pasa en CICLO, LAS ISLAS y el libro (r1, r5).
- **Capturas:** `2_radio_sobre_secundaria.png`, `2b_r5_radio_sobre_secundaria.png`.
- **Propuesta:** subir la caja de radio hasta que su borde de abajo quede arriba del rótulo SECUNDARIA, unos 4 px.

### 3. En el relevo, la radio ancha tapa el rótulo del avión

- **Qué se pisa:** en el relevo de CICLO (cuando toma el mando el próximo piloto), la línea de radio sale en la caja ancha sin carita, abajo a la izquierda. Esa caja queda encima del rótulo SKYHAWK y del borde de arriba del retrato.
- **Captura:** `3_relevo_radio_sobre_skyhawk.png`.
- **Propuesta:** apoyar esa caja arriba del rótulo del avión, o correrla a la derecha del retrato.

## Encontrado leyendo el código, sin captura

Salen del inventario (`docs/CARTELES_INVENTARIO.md`). No los vi en pantalla.

- **Al morir, la causa se dice dos veces.** En un relevo con puntos salen juntos "-N PUNTOS" y la frase larga de la causa en la pila, más la caja roja nueva de la causa corta (la de GENERAL), arriba a la derecha.
- **Caja roja contra la placa AMENAZA en POR LA PATRIA.** Por código ocupan la misma franja del borde derecho. En mis capturas de la muerte el HUD ya no estaba, así que no se veían juntas.
- **Exocet en doble.** "EXOCET SIN BLANCO" puede salir dos veces con distinto subtítulo, o junto a "EXOCET FUERA DE ALCANCE", y llena los dos lugares de la pila.

## Lo que está bien

- VIENTOS DESTREZA: DESPEGANDO ya sale debajo del cuadro de MEJOR (el arreglo de hoy, sin commitear). (17/12: el cartel DESPEGANDO se sacó; el arreglo sigue para los demás carteles de esa esquina.)
- POR LA PATRIA, LAS ISLAS y el libro: la pila y la placa de radar no se tocan.
- Cuando la radio está arriba a la derecha, los carteles bajan debajo de ella.
- Con tres carteles a la vez, la pila deja dos, como está pensada.

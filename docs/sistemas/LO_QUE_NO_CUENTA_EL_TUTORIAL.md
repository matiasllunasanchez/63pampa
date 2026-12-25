# Lo que no cuenta el tutorial

Relevado el 24/12/2026 leyendo el código de ese día (`main` en `eb5b64b1`, más lo que estaba sin commitear). No se abrió el juego: todo sale de leer el código.

- Los números salen del código. Lo que no pude confirmar dice **no verificado**.
- **A prueba** = está en la carpeta pero sin commitear al 24/12/2026.
- Quedan afuera los modos apartados del menú (`src/data/cuarentena.js:28`), las herramientas de desarrollo y lo que solo se abre con ellas.
- Las líneas son las del 24/12/2026. `game.js` se mueve todos los días: si una no coincide, buscá el nombre.

**Cómo leer cada punto**

- **Importancia:** *alta* = sin saberlo perdés o te frustrás; *media* = jugás bastante mejor si lo sabés; *baja* = curiosidad.
- **Lugar:** *tutorial*, *primera vez* (un aviso en vuelo cuando pasa por primera vez), *consejo* (en una pantalla que ya existe, ver la sección 2), *controles*, *álbum* o *que se descubra*.

---

## 1. Qué enseña hoy el tutorial

Cuenta como enseñado solo lo que explica una línea, un aviso o una tarea. Los pasos están en `src/data/tutorial.js:89-335`.

| Etapa | Lo que explica |
|---|---|
| **1. Despegar y volar** | Despegar con más de 60 % de potencia; 18 % o menos te cae, más de 90 % mucho rato recalienta y corta el motor; subir y bajar; rolar; poscombustión (prende arriba del 50 %, se carga con potencia baja); PAUSA muestra los controles; volar a menos de 5 m; la sal del vidrio y que se limpia subiendo; el poder RASANTE (barra PERFECTO 4 s, aguja en la zona amarilla, cada acierto una carga, el radar te pierde, el cañón tira solo, los golpes duelen igual); el tablero; la barra de ruta |
| **2. Pelear** | El cañón apunta con la nariz y se calienta; Harriers de frente antes de que pasen; el tonel; Sidewinder de frente (correrse o pirueta) y de cola (pirueta); chafitas; concentración (dos cargas, juntas duran el doble); el reloj de daño |
| **3. La pasada y la vuelta** | La raya del radar; elegir y soltar el arma secundaria; soltar tanques da velocidad y saca combustible; la bomba (12 m, mantener la mira, soltar en verde); escapar rasante; qué gasta combustible; la Chancha |
| **4. Las islas** | Radar inglés, propio o ninguno; arriba de 20 m en zona inglesa te ven y salen Harriers; atacar la base; la brújula |

Al terminar cada etapa salen tres consejos (`src/data/tutorial.js:350`, `:356`, `:376`, `:397`).

**Ya está escrito y no se usa.** En el archivo hay escenas que ningún paso llama: la eyección (`TUT4_EYECCION`, `:637`), el hielo (`TUT1_HIELO`, `:466`), las olas (`TUT1_OLAS`, `:482`), el relieve que te tapa del radar (`TUT4_RELIEVE`, `:618`) y el clima (`TUT4_CLIMA`, `:629`). El hielo y el esquive se sacaron a propósito (`:202`, `:206`).

---

## 2. Dónde se pueden contar cosas hoy

| Pantalla | Qué muestra | ¿Sirve para consejos? |
|---|---|---|
| **Perdiste** | Causa, por qué pasó (`que_*`) y un recuadro de nota histórica (`src/render/screens.js:590`) | **La mejor.** El jugador está parado, acaba de perder y ya se sabe la causa: el consejo puede ser el de esa muerte |
| **Fin de etapa del tutorial** | Tres consejos, con los botones dibujados según el mando (`src/render/screens.js:249-267`) | Sí. Ya resuelve el problema de nombrar teclas |
| **Pausa** | Menú corto (`src/render/menus.js:2543`) | Sí, para un renglón. Falta mirar en pantalla si entra |
| **Avisos en vuelo** | Una caja con cuatro tonos (`src/data/avisos.js:11`) | Solo para "primera vez". Con cuidado: el 23/12 se sacaron avisos porque sobraban |
| **Descripción de cada modo** | Un renglón en ARCADE (`src/render/menus.js:1496`) | Sí, para la regla principal del modo |
| **Controles** | Tabla por categorías (`src/data/controles.js`) | Solo para acciones, no para reglas |
| **Álbum** | Qué es, un dato y la historia (`src/data/album.js:52`) | Sí, para curiosidades largas |

No encontré una pantalla de carga con textos: el arranque es la secuencia del gabinete (`src/render/arranque.js:1`).

**Dos cosas a tener en cuenta en la pantalla de Perdiste:**

1. La lista rotativa (`facts`, seis notas, `src/data/strings.js:1585`) sale solo si la causa no tiene nota propia, y casi todas la tienen (`src/data/derrotas.js:17-55`). Sumar consejos a esa lista haría que casi no se vean.
2. El recuadro lo cuenta Juan, y Juan solo cuenta historia real (`src/data/juan_notas.js:1`). Un consejo de juego iría con otro rótulo y sin su cara.

**Lo que haría:** en ese lugar, alternar entre la nota de Juan y un recuadro CONSEJO, elegido por la causa de la muerte. Los botones, con las mismas marcas `⟦…⟧` de los consejos del tutorial.

---

## 3. El listado

### A. Eyectarse y morir

> **Cambió mientras se hacía este listado (24/12/2026, a prueba, otro chat todavía lo está terminando).** Matías pidió
> «si eyectas sacas un extra de puntos qe si te estrellas». En el código ya se puede saltar cuando quieras en POR LA
> PATRIA, CICLO, PAZ y DESTREZA, además de LAS ISLAS; en CONTRARRELOJ no. El premio es de 2.500 puntos más el 10 % de
> lo que ganó ese avión (`EYECCION_PUNTOS` en `src/data/tuning.js`, `premioEyeccion` en `src/game.js`). Los puntos 2, 3,
> 4 y 5 cuentan cómo era antes: hay que rehacerlos cuando ese chat cierre.

**1. Eyectarte mientras el avión se arrastra da puntos.** Chocaste, el avión todavía patina antes de explotar, y si te eyectás ahí salvás al piloto.
- **Número:** +2.500, una vez por avión. Hay que mantener 0,35 s; el arrastre dura entre 0,8 y 2,8 s.
- **Se cuenta hoy:** en ningún lado antes de que pase. Durante el arrastre no hay cartel. Si lo hacés, sale "PILOTO A SALVO" y el total al final.
- **Modos:** los del pasillo. En LAS ISLAS no hay arrastre.
- **Importancia:** alta. **Lugar:** primera vez (los botones dibujados durante el arrastre) y consejo en Perdiste.
- **Evidencia:** `src/game.js:8978-8995`, `src/data/tuning.js:2778-2782`, `src/render/screens.js:569`; LAS ISLAS, `src/game.js:8999`.

**2. Sin combustible el avión no explota: planea y te podés eyectar.**
- **Número:** no suma puntos. Si queda otro avión, la partida sigue con él. Si no queda, termina.
- **Se cuenta hoy:** sí, en el momento: cartel "EYECTATE / SIN COMBUSTIBLE" con los botones.
- **Modos:** todos los que gastan combustible.
- **Importancia:** media (ya avisa solo). **Lugar:** el tutorial, junto con el punto 3.
- **Evidencia:** `src/game.js:8462-8470`, `:8388-8393`.

**3. En LAS ISLAS te podés eyectar cuando quieras, y el lugar cambia el premio.**
- **Número:** zona inglesa 0, zona neutral +500, zona argentina +1.500. Hay que mantener 0,6 s; con joystick se arma y quedan 5 s para saltar.
- **Se cuenta hoy:** la acción está en CONTROLES. Que el premio depende de la zona se ve recién después de saltar.
- **Modos:** LAS ISLAS. En VIENTOS · PAZ también se puede, sin premio (**a prueba**).
- **Importancia:** alta. **Lugar:** tutorial, etapa 4: la escena `TUT4_EYECCION` ya está escrita y sus teclas coinciden con las de hoy.
- **Evidencia:** `src/data/islas_teatro.js:139`, `src/game.js:8344`, `:8379-8382`, `:8415-8417`; teclas, `src/data/strings.js:622`, `ctrlEyectaKReg`.

**4. En vuelo normal no te podés eyectar en POR LA PATRIA ni en CICLO.** Solo arrastrándote o sin combustible. Si te derriba un misil o una bala, que el piloto salte es azar.
- **Número:** 70 % de chance de que salte.
- **Se cuenta hoy:** en ningún lado. El álbum dice que "con el avión perdido y cayendo, todavía te podés eyectar" (`src/data/album.js:54`).
- **Importancia:** media. **Lugar:** consejo en Perdiste, y ajustar el álbum.
- **Evidencia:** `src/game.js:8344`, `src/data/tuning.js:2747`.

**5. Perder un avión no te saca puntos en POR LA PATRIA ni en CICLO.**
- **Número:** existe una pena del 35 % del puntaje, pero está apagada en esos dos modos. En los demás solo se cobra si queda otro avión, y LAS ISLAS, el tutorial y la salida abierta del libro se vuelan con uno. **Hoy no encontré ningún modo abierto donde se cobre.**
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** media, porque cambia la idea de "salvar los puntos": hoy eyectarte **suma**, no evita una pérdida. **Lugar:** consejo en Perdiste.
- **Evidencia:** `src/game.js:460`, `:9304`, `src/data/tuning.js:3245`; un avión: `src/game.js:7410`, `src/data/tutorial.js:55`, `src/core/squad.js:30`.

**6. Lo que sumás queda en tu cuenta aunque mueras o lo gastes.** El total de la cuenta crece con cada punto ganado y no baja cuando gastás en vuelo.
- **Número:** solo CONTRARRELOJ le resta.
- **Se cuenta hoy:** CONTRARRELOJ muestra "Tus puntos"; el resto, en ningún lado.
- **Importancia:** media. **Lugar:** consejo en Perdiste.
- **Evidencia:** `src/game.js:2679-2690`, `:3006`.

### B. Puntos

**7. Cuanto más bajo volás, más vale cada segundo.**
- **Número:** hasta 4,5 m ×10; hasta 9 m ×5; hasta 16 m ×2; más arriba ×1. La base es 12 puntos por segundo.
- **Se cuenta hoy:** el tutorial enseña a volar bajo por el radar, no por los puntos.
- **Modos:** los del pasillo; VIENTOS tiene su propia cuenta.
- **Importancia:** alta (es la regla central del puntaje). **Lugar:** consejo en Perdiste y descripción de POR LA PATRIA.
- **Evidencia:** `src/core/util.js:23`, `src/systems/flight.js:922-924`, `src/data/tuning.js:40`.

**8. La poscombustión multiplica todo lo que ganás.**
- **Número:** ×2 en todo, y ×4 en los puntos por volar, porque se aplica dos veces.
- **Se cuenta hoy:** en ningún lado. **Ojo:** el ×4 puede no ser a propósito; conviene decidirlo antes de contarlo.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:2032`, `src/game.js:14519`, `src/systems/flight.js:922`.

**9. En concentración ganás menos.**
- **Número:** ×0,75 con una carga; ×0,5 con las dos.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:446`, `src/game.js:14519`.

**10. Rozar las cosas sin tocarlas da puntos.**
- **Número:** 75; 250 si lo hacés en plena pirueta.
- **Se cuenta hoy:** suena, pero no se explica.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/systems/collision.js:495-497`.

**11. Esquivar misiles también suma, y bajarlos a cañonazos suma más.**
- **Número:** esquivar uno común 75, un Sidewinder 150, bajar uno con el cañón 400. Si hacés chocar dos Sidewinder entre sí, 400 por cada uno.
- **Se cuenta hoy:** sale el número en pantalla; que se puede hacer, en ningún lado.
- **Importancia:** baja. **Lugar:** que se descubra, o consejo.
- **Evidencia:** `src/systems/collision.js:841`, `:723`, `:951`, `:595`; `src/data/tuning.js:2845`.

**12. Al Harrier te conviene romperle el ataque, y bajarlo paga mucho más.**
- **Número:** espantarlo 1.500, derribarlo 6.000, aguantar hasta que se vaya 900.
- **Se cuenta hoy:** el número, cuando pasa.
- **Importancia:** baja. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:1879-1882`.

**13. Podés cortar el cable de la radiosonda, pero no tocarla.**
- **Número:** cortar el cable da 400 por el multiplicador de altura. Tocar el globo o la caja te mata.
- **Se cuenta hoy:** en ningún lado antes.
- **Importancia:** baja. **Lugar:** álbum o que se descubra.
- **Evidencia:** `src/systems/collision.js:400-408`, `src/data/tuning.js:3008`.

### C. Usar cosas cuesta puntos

**14. En POR LA PATRIA y CICLO los poderes se pagan con puntaje.** Si no te alcanza, no salen.
- **Número:** Chancha 1.500, concentración 800, chafitas 400, radar propio 300.
- **Se cuenta hoy:** se ve el descuento al usarlos, y "CUESTA N" cuando no te alcanza. El tutorial los da gratis y no avisa.
- **Importancia:** alta: aprendés a usarlos gratis y después te bajan el puntaje. **Lugar:** primera vez, en la primera corrida de cada modo.
- **Evidencia:** `src/data/modos_sueltos.js:123`, `src/game.js:1153-1170`.

**15. La Chancha tiene reglas distintas en cada modo.**
- **Número:** POR LA PATRIA: 1.500 puntos y una cada 120 s. CICLO: viene sola cada 4 buques y tenés una llamada extra por corrida, sin costo. LAS ISLAS: gratis, una cada 60 s.
- **Se cuenta hoy:** cuando la pedís y no puede venir, un cartel dice por qué.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:595`, `src/game.js:1750`, `:1792-1805`.

**16. Si vas muy rápido, la Chancha no viene.**
- **Número:** hasta 463 km/h.
- **Se cuenta hoy:** el tutorial dice que si vas rápido te soltás, no que no viene.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:583`.

**17. Llamar a la Chancha con el RASANTE prendido te corta el poder.** Pasa en los modos donde está siempre disponible.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** media. **Lugar:** primera vez.
- **Evidencia:** `src/game.js:1762`.

### D. Misiles y radar

**18. Prender la poscombustión de golpe puede sacarte los misiles de encima.** Vale el momento de prenderla, no tenerla prendida.
- **Número:** 75 % de chance por cada misil guiado que viene.
- **Se cuenta hoy:** cuando perdés por un Sidewinder (`src/data/strings.js:825`, `que_sidewinder`) y en el álbum, solo para ese misil. Que sirve para todos, en ningún lado.
- **Importancia:** alta. **Lugar:** tutorial, etapa 2, una frase en el paso del misil de cola.
- **Evidencia:** `src/systems/collision.js:602-612`, `src/data/tuning.js:3284`.

**19. Al Sea Wolf no lo esquivás volando bajo.** Hay que quebrar de costado justo antes del impacto o cambiar de piloto, que se lleva los misiles.
- **Número:** tira uno cada 0,6 s mientras estés cerca del buque, y deja de corregir en el último tramo.
- **Se cuenta hoy:** recién cuando te mata (`src/data/strings.js:797`, `que_seawolf`). El tutorial enseña que abajo del radar "no existimos".
- **Importancia:** alta: hace lo contrario de lo que aprendiste. **Lugar:** primera vez que entrás en su zona.
- **Evidencia:** `src/data/tuning.js:2792-2801`, `src/game.js:7518-7535`.

**20. Las chafitas no sirven contra todos.**
- **Número:** engañan al Sea Dart, al Sea Wolf y al Sidewinder. Al Sea Cat no. Tenés 2 cargas por avión y frenan 15 %.
- **Se cuenta hoy:** el tutorial las enseña solo con el Sidewinder. Que el Sea Cat las ignora, en ningún lado.
- **Importancia:** media. **Lugar:** consejo al morir por un Sea Cat.
- **Evidencia:** `src/data/tuning.js:1413-1424`, `:1427-1431`.

**21. Si te vieron, tirá chafitas y bajá del radar: se borran las alarmas.**
- **Número:** tenés 4 s para bajar.
- **Se cuenta hoy:** en el momento, con el aviso "¡ABAJO, YA!" (`src/data/strings.js:141`, `chapitas_baja`).
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:1412-1423`.

**22. La alarma se va si te escondés, y se va más rápido si vas rápido.**
- **Número:** 10 s seguidos abajo del radar por cada estrella, a velocidad normal. La velocidad lo cambia entre ×0,5 y ×2, y con el RASANTE hasta ×2,5. Asomarte más de 1,2 s reinicia la cuenta.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** alta: sin esto la alarma parece no irse nunca. **Lugar:** primera vez que se enciende una estrella.
- **Evidencia:** `src/data/tuning.js:2692-2712`.

**23. Tu propio radar te delata.**
- **Número:** cada segundo prendido llena casi la mitad de la barra de detección (0,45), aunque vueles bajo. Solo sirve arriba de 22 m.
- **Se cuenta hoy:** en el álbum ("prenderlo es asomarte") y, en parte, al perder sin contacto.
- **Modos:** Super Étendard, Neptune, Dagger y Mirage.
- **Importancia:** media. **Lugar:** consejo o ficha del avión.
- **Evidencia:** `src/data/radar_propio.js:12-30`.

**24. Un tanque soltado puede llevarse un misil.**
- **Número:** +150 si lo engaña.
- **Se cuenta hoy:** sale "¡SEÑUELO!" si pasa.
- **Importancia:** baja. **Lugar:** que se descubra.
- **Evidencia:** `src/data/tuning.js:1361`.

**25. Ir rápido te hace más difícil de pegar, y las piruetas lo multiplican.** Cuanto más difícil la pirueta, mejor.
- **Número:** nunca llega a 100 %: el tope va de 75 % a 88 % según la pirueta. Rolar también ayuda, pero solo el primer segundo; se apaga a los 2 s.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** media. **Lugar:** consejo, y el nivel de cada pirueta en CONTROLES → PIRUETAS.
- **Evidencia:** `src/core/esquive.js:13-23`, `src/data/perfiles.js:60-95`.

**26. Con un Harrier en la cola, frenar hace que se pase de largo.**
- **Número:** sirven siete maniobras, entre ellas la cobra, el derrape y el mortal.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** media. **Lugar:** consejo cuando perdés por un Harrier.
- **Evidencia:** `src/data/tuning.js:1883-1890`.

**27. La ráfaga del Harrier avisa que viene el misil.**
- **Número:** cada bala saca 8 de salud. Hasta que un Harrier no te disparó, no te tira el Sidewinder.
- **Se cuenta hoy:** solo cuando esa ráfaga te mata (`src/data/strings.js:824`, `que_aden`).
- **Importancia:** media. **Lugar:** consejo cuando perdés por un Sidewinder.
- **Evidencia:** `src/data/tuning.js:2931-2934`, `src/core/damage.js:66`.

### E. Cañón y bombas

**28. Tirar de a un tiro traba el cañón.** Conviene mantener apretado un instante y soltar.
- **Número:** una ráfaga de 1 o 2 balas tiene 12 % de chance de trabarlo, y sube 10 puntos por cada toque seguido, hasta 60 %. Con más de 2 balas la cuenta vuelve a cero.
- **Se cuenta hoy:** en ningún lado. El tutorial pide "ráfagas cortas" y no avisa que demasiado cortas también traban.
- **Importancia:** alta. **Lugar:** tutorial, etapa 2. Es cambiar una frase, no sumar un paso.
- **Evidencia:** `src/data/tuning.js:447`, `src/systems/flight.js:1212-1225`, `src/data/tutorial.js:515`.

**29. La bomba necesita caer un rato para armarse.** Soltada muy cerca o muy bajo, pega y no explota.
- **Número:** medio segundo de caída.
- **Se cuenta hoy:** cuando perdés por eso (`src/data/strings.js:802`, `que_bomba_dormida`) y en el álbum. El tutorial habla de quedarte corto, no de que no explote. Los carteles nuevos que explican por qué erraste están **a prueba**.
- **Importancia:** alta. **Lugar:** consejo en Perdiste (ya está) y reforzarlo ahí.
- **Evidencia:** `src/data/bombas.js:24-49`.

**30. La MK-17 puede fallar aunque la tires perfecto, y la BRP no.**
- **Número:** la MK-17 detona entre 10 % y 50 % de las veces; después de 3 fallas seguidas, la siguiente detona sí o sí. A veces explota tarde. Además se traba al soltarla el 12 % de las veces; la BRP, el 6 %.
- **Se cuenta hoy:** la nota histórica de cada bomba cuenta algo parecido; las chances, en ningún lado.
- **Importancia:** alta: sin saberlo parece un error del juego. **Lugar:** primera vez que una MK-17 bien tirada no explota.
- **Evidencia:** `src/data/bombas.js:33-34`, `:46-54`.

**31. Los tanques también son un arma.**
- **Número:** uno lleno le pega al buque como una bomba; uno vacío, la mitad. Uno solo baja un helicóptero o un avión.
- **Se cuenta hoy:** en ningún lado; el tutorial te reta por soltarlos en vez de la bomba.
- **Importancia:** baja. **Lugar:** que se descubra.
- **Evidencia:** `src/data/tuning.js:2605-2618`.

**32. Podés dejar ciego al buque a cañonazos antes de bombardearlo.**
- **Número:** romper el lanzador de Sea Cat da 160 puntos y deja de tirar; con el radar 909 roto, cerca del buque podés subir sin que te carguen Sea Dart.
- **Se cuenta hoy:** la radio lo comenta cuando ya lo rompiste.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/sistemas_buque.js:31-47`, `src/systems/flight.js:1092-1097`.

**33. Podés pasar por el agujero que abre la bomba (a prueba).**
- **Número:** el de la MK-17 mide 7,5 de radio; el de la BRP, 6,6. En la zona de máquinas el agujero no atraviesa: hace falta un segundo golpe. En CICLO, si te estrellás, el avión siguiente encuentra el agujero que dejaste.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** baja. **Lugar:** que se descubra.
- **Evidencia:** `src/data/blanco.js:208-214`, `src/data/bombas.js:41`.

**34. Una explosión recién nacida te mata; un instante después, solo te daña.**
- **Número:** mata los primeros 0,22 s; daña hasta los 0,8 s.
- **Se cuenta hoy:** cuando perdés por eso (`src/data/strings.js:816`, `que_estallido`).
- **Importancia:** media. **Lugar:** ya está bien donde está.
- **Evidencia:** `src/data/tuning.js:157`.

### F. El poder RASANTE

**35. Seguir acertando después de completar la palabra te da escudos.**
- **Número:** con 7 aciertos tenés el poder. Cada 3 más, un escudo que perdona un golpe, hasta 3.
- **Se cuenta hoy:** en ningún lado. El aviso de los escudos está callado (`src/data/avisos.js:38`).
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:972`, `src/systems/rasante.js:67-69`, `src/core/aguante.js:106`.

**36. Cada acierto de la aguja sube el multiplicador.**
- **Número:** arranca en ×10 y suma 3 por acierto, hasta ×40. Tocar afuera de la zona te saca tiempo.
- **Se cuenta hoy:** el número se ve; de dónde sale, en ningún lado.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/core/aguante.js:84`, `:131`, `src/systems/aguante.js:165-168`.

**37. Mientras dura el RASANTE, la poscombustión es gratis y avanzás más.**
- **Número:** la distancia rinde ×1,5. Dura 45 s como mucho; 15 s en el tutorial y 6 s en LAS ISLAS.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/systems/flight.js:342-348`, `src/data/tuning.js:929`, `:972`.

**38. Con el RASANTE puesto podés bombardear a cualquier altura, y paga más.** El avión sube solo después de soltar.
- **Número:** ×1,5 en los puntos del buque. Tenés que llegar con el poder ya prendido: a menos de 1.200 del buque no se arma.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** alta: cambia cómo atacás, y si lo intentás tarde no pasa nada y no sabés por qué. **Lugar:** consejo cuando errás la bomba.
- **Evidencia:** `src/data/tuning.js:942-950`, `src/data/blanco.js:98`, `src/game.js:11038-11039`, `:8853`.

**39. Durante el RASANTE, pasar finito entre los obstáculos encadena puntos.**
- **Número:** 100 por la cadena, hasta ×10, con 2,5 s para enganchar el siguiente.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** baja. **Lugar:** que se descubra.
- **Evidencia:** `src/data/tuning.js:971`, `src/systems/rasCorrida.js:140-142`.

### G. Clima, vidrio y combustible

**40. El hielo hace pesado al avión, y se va bajando.**
- **Número:** se junta con 0 °C o menos y humedad. Con el hielo lleno perdés 30 % del control. Se derrite volando a menos de 60 m sobre el mar.
- **Se cuenta hoy:** un consejo al final de la etapa 4, el aviso en vuelo y el álbum.
- **Importancia:** media. **Lugar:** ya alcanza.
- **Evidencia:** `src/data/frio.js:23-30`.

**41. La sal la lavan la nube y la lluvia, no la altura sola.**
- **Número:** tarda 170 s en taparte el vidrio. Adentro de la nube se limpia en 6 s; con lluvia, en 75 s. Solo aparece con 6 °C o menos.
- **Se cuenta hoy:** la etapa 1 te hace subir, sin decir que limpia la nube.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/tuning.js:3068`, `src/systems/salitre.js:10-15`, `src/data/frio.js:35`.

**42. Los rayos te pueden romper el radar o el altímetro.**
- **Número:** cuando uno cae cerca, 60 % de chance de cortarte el radar propio y 45 % de que falle el altímetro entre 5 y 10 s. Arriba de 500 m caen cerca mucho más seguido.
- **Se cuenta hoy:** en ningún lado antes de que pase (**no verificado** si hay un aviso en el momento).
- **Importancia:** baja. **Lugar:** álbum o consejo.
- **Evidencia:** `src/data/tuning.js:3025-3040`.

**43. Las piruetas gastan combustible.**
- **Número:** 1,5 % del tanque cada una; las dos familias más difíciles, 5 % y 8 %.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** media. **Lugar:** CONTROLES → PIRUETAS o consejo.
- **Evidencia:** `src/data/tuning.js:2507-2512`, `src/systems/moves.js:20`.

### H. La escuadrilla y la base

**44. Podés mandar un avión roto a la base y vuelve sano.** Mientras está allá no cuenta como vida, y el último no se puede ir.
- **Número:** 45 s; si mandás varios, se reparan de a uno.
- **Se cuenta hoy:** la acción está en CONTROLES. Que deja de ser vida, en ningún lado.
- **Modos:** POR LA PATRIA y CICLO.
- **Importancia:** alta. **Lugar:** primera vez que te toca un avión con fallas.
- **Evidencia:** `src/data/fallas.js:46`, `src/game.js:1030-1044`; teclas, `src/data/strings.js:622`, `ctrlTallerKReg`.

**45. Podés cambiar de piloto sin perder el avión.** El que se va se lleva los misiles que te seguían.
- **Número:** 3 s de espera entre cambios. No sale con una bomba tuya en el aire, ni atacando al buque, salvo que haya un Sea Wolf volando.
- **Se cuenta hoy:** la acción está en CONTROLES; que arrastra los misiles, solo al morir por un Sea Wolf.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/game.js:7512-7535`, `src/core/squad.js:66`.

**46. El compañero que entra trae combustible de sobra.** Venía atrás gastando menos.
- **Número:** gastó el 60 % de lo que gastaste vos.
- **Se cuenta hoy:** en ningún lado.
- **Importancia:** baja. **Lugar:** que se descubra.
- **Evidencia:** `src/core/squad.js:23-27`.

**47. Una explosión cerca te puede romper algo.**
- **Número:** 25 % de chance; casi siempre las bombas o el cañón.
- **Se cuenta hoy:** en el momento, con el aviso "¡ESQUIRLA!". Que pasar cerca de una explosión es lo que la causa, en ningún lado.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/fallas.js:42`.

**48. Elegir una carta también te recarga las bombas y las chafitas.**
- **Se cuenta hoy:** en ningún lado.
- **Modos:** POR LA PATRIA (cada 6 km; algunos aviones, 5 u 8) y CICLO (una por buque).
- **Importancia:** media: te conviene gastarlas antes de que llegue. **Lugar:** consejo.
- **Evidencia:** `src/game.js:679-688`, `src/data/banco_suelto.js:33`, `src/data/perfiles.js:126-132`.

### I. Reglas de cada modo

**49. POR LA PATRIA y CICLO se ponen más difíciles con los kilómetros.**
- **Número:** la presión llega a ×3 a los 50 km. La dificultad elegida cambia los aviones (8, 6, 3 o 1) y, en las dos más duras, saca las ayudas que marcan Harriers y objetivo.
- **Se cuenta hoy:** la cantidad de aviones y "dificultad creciente", sí. La pantalla de dificultad solo dice cuántos aviones hay (`src/render/menus.js:471`): que se van las ayudas, no.
- **Importancia:** media. **Lugar:** pantalla de dificultad.
- **Evidencia:** `src/data/modos_sueltos.js:23-28`, `:47`.

**50. En CICLO los puntos del ataque se cobran recién cuando pasás el buque vivo.** Si caés antes, se pierden.
- **Número:** pasar vivo da 300; hundirlo 3.000; averiarlo 600; una bomba que pasó cerca 250; una que pegó y no explotó 400.
- **Se cuenta hoy:** sale "¡PASASTE!" con el total. La regla, en ningún lado.
- **Importancia:** alta. **Lugar:** primera vez en CICLO, o la descripción del modo.
- **Evidencia:** `src/systems/blanco.js:380-405`, `src/data/blanco.js:215-227`.

**51. En LAS ISLAS pegarle a lo nuestro resta.**
- **Número:** −800 por cada uno.
- **Se cuenta hoy:** en el momento, con un cartel.
- **Importancia:** media. **Lugar:** ya alcanza.
- **Evidencia:** `src/data/islas_teatro.js:134`, `src/systems/islas/islas.js:874`.

**52. En LAS ISLAS podés aterrizar en Puerto Argentino y comprar mejoras con puntos.** También te llena el tanque, las bombas y las chafitas.
- **Número:** entrar alineado (25°), a menos de 3 m sobre la pista y sin caer a pique. Llevás una sola bomba, así que es la forma de recargar.
- **Se cuenta hoy:** no encontré dónde se explique; la descripción del modo dice "Volá libremente por las islas".
- **Importancia:** alta: es la mitad del modo y puede pasar desapercibida. **Lugar:** primera vez que se acaba la bomba, y la descripción del modo.
- **Evidencia:** `src/game.js:708-719`, `src/data/islas_teatro.js:122`, `:141`.

**53. En LAS ISLAS casi ninguna bomba hunde un buque.**
- **Número:** de las que pegan, detona el 7 %. Sin detonar dañan, pero no hunden. El 12 % se traba al soltarla.
- **Se cuenta hoy:** se ve cada resultado; la chance, en ningún lado.
- **Importancia:** media. **Lugar:** consejo.
- **Evidencia:** `src/data/islas_teatro.js:163-165`.

**54. En PAZ hay puntos, y cada cosa suma distinto.**
- **Número:** 5 por segundo, 100 por kilómetro, 12 por segundo volando a menos de 6 m, 150 por pirueta, 120 por pasar cerca de un animal sin tocarlo.
- **Se cuenta hoy:** en la tabla del final.
- **Importancia:** baja. **Lugar:** que se descubra.
- **Evidencia:** `src/data/vientos.js:110`.

**55. En DESTREZA, desde el sexto aro seguido, cada uno vale su número de racha.**
- **Número:** los primeros cinco valen 100; el sexto 600, el séptimo 700, sin tope. Errar uno te devuelve al principio.
- **Se cuenta hoy:** los colores están explicados en el menú; la racha, **no verificado**.
- **Importancia:** media. **Lugar:** la chapa que ya está a la derecha del menú.
- **Evidencia:** `src/systems/aros.js:31-33`, `src/data/vientos.js:138`.

**56. En CONTRARRELOJ apostás puntos de tu cuenta, y chocar es perderlos.**
- **Número:** se apuesta el 10 % de tus puntos, hasta 50.000; necesitás 10.000. Paga ×0,5, ×1, ×3 u ×8.
- **Se cuenta hoy:** sí, en el menú del modo.
- **Importancia:** media. **Lugar:** ya alcanza.
- **Evidencia:** `src/data/contrarreloj.js:16-24`, `src/data/strings.js:197`, `crReglas`.

---

## 4. Mi recomendación

**Al tutorial, solo tres cosas.** Dos son cambiar o sumar una frase, así que casi no lo alargan:

1. **Eyección, etapa 4** (puntos 1, 2 y 3): usar la escena que ya está escrita y agregarle que también se puede después de chocar.
2. **Toques sueltos, etapa 2** (punto 28): cambiar "ráfagas cortas" por algo como "mantené un instante y soltá: ni de corrido ni de a un tiro".
3. **Poscombustión contra misiles, etapa 2** (punto 18): una frase en el paso del misil de cola.

**Aviso la primera vez que pasa, nueve:** los botones durante el arrastre (1), lo que cuesta usar poderes (14), el Sea Wolf (19), cómo se va la alarma (22), la MK-17 que no explota (30), mandar un avión a la base (44), los puntos en juego de CICLO (50), la tienda de LAS ISLAS (52) y que la Chancha corta el RASANTE (17).

**Consejo en Perdiste, según la causa:** el resto de los de importancia alta y media.

**Que se descubran:** 11, 24, 31, 33, 39, 46 y 54.

---

## 5. Textos que no coinciden con el juego

| Dónde | Qué dice | Qué hace el juego |
|---|---|---|
| `src/data/tutorial.js:356` y `:515` | "Ráfagas cortas" | Las de 1 o 2 balas pueden trabar el cañón (`src/data/tuning.js:447`) |
| `src/data/cartas_lee.js:24` y `:44` | El cañón tira "con X o ESPACIO" | Con los controles de hoy, X es la concentración (`src/core/input.js:306`, `:813`) |
| `src/data/album.js:54` | Cayendo, "todavía te podés eyectar" | Derribado por misil o bala, es azar (`src/data/tuning.js:2747`) |
| `src/data/tutorial.js:572` | "Abajo del radar no existimos" | El Sea Wolf te tira igual (`src/data/strings.js:797`, `que_seawolf` lo dice bien) |
| `src/data/tutorial.js:491` | La poscombustión "gasta el triple" | El gasto extra se multiplica por 3 solo en el tutorial (`src/game.js:7301`) |
| `src/data/strings.js:403`, `tip2` | La poscombustión "duplica el puntaje" | Los puntos por volar quedan en ×4. No encontré que `tip1`, `tip2` y `tip3` se muestren en algún lado |
| `src/data/islas_teatro.js:138` (comentario) | Morir en LAS ISLAS sin eyectarte cuesta la pena | Se vuela con un solo avión y la pena se cobra solo si queda otro (`src/game.js:7410`, `:9304`) |
| `docs/MECANICAS.md:50`, `:432`, `:562` | La base tarda 90 s y se pide con R | Tarda 45 s (`src/data/fallas.js:46`) y se pide con T, o Y para todos (`src/data/strings.js:622`, `ctrlTallerKReg`) |
| `docs/MECANICAS.md:506` | Si te bajan perdés el 35 % | En POR LA PATRIA y CICLO no (`src/game.js:460`) |

---

## 6. Parecen secretos a propósito

Mejor no contarlos en ningún consejo:

- **Dos logros ocultos en Steam:** eyectarte 20 veces y derribar 20 Sea Harrier (`src/data/logros_lanzamiento.js`, los marcados como ocultos). El de la eyección se puede cruzar con el punto 1: contar que da puntos no revela el logro.
- **La MK-17 falla a propósito.** El código dice que la idea es transmitir la frustración (`src/data/bombas.js:28-34`). Si se cuenta, contaría que puede fallar, sin los porcentajes ni el tope de fallas seguidas.

---

## 7. Qué falta mirar

- No jugué ni miré ninguna pantalla: dónde entra un consejo hay que verlo en el juego.
- Repasé por arriba, sin buscar qué falta explicar: las cartas una por una, el Exocet y el Neptune del libro de vuelo, las estadísticas, el ranking y las estampitas.
- La noche y el sol: no busqué a fondo si cambian algo más que la vista. El sol sube la temperatura, o sea menos hielo (`src/data/frio.js`, `T_SOL`).
- Los marineros en cubierta (**a prueba**) no entraron en el listado.

# Revisión de la tienda y del cuestionario de Acceso anticipado — juego gratis (13/12/2026)

Comparé tres cosas: la página pública de Steam tal como se ve hoy (bajada el 13/12), el estado real
del juego en el código (HEAD 2bc0faa3) y lo que tiene el build que está subido en Steam (0.24.0,
commit 35553b69).

**Lo más importante antes de pegar nada.** El build que está en Steam y el código de hoy no tienen
lo mismo en el Libro de vuelo:
- **Build 0.24.0, el que está subido:** se abren 2 salidas, el rescate al Belgrano y el ataque al
  Invencible. Las otras salen en gris como PRÓXIMAMENTE.
- **El código de hoy:** se abren las 6, porque el 13/12 se prendió `LIBRO_REPASO`, que en los
  comentarios figura como interruptor "para repasar".

> ❓ **¿Las 6 salidas quedan abiertas para el próximo build?** De eso depende qué dice
> "estado actual". Abajo van las dos versiones: **[6]** si quedan abiertas y **[2]** si no.

Steam no lo toqué. Esto es para que lo pegues vos.

---

## 1. Cuestionario de Acceso anticipado

### ¿Cambiará el precio durante y después del acceso anticipado?
- **Actual:** "El precio se va a confirmar antes del lanzamiento. Sea cual sea, no va a subir cuando el juego salga del acceso anticipado."
- **Propuesto (tu texto):** "RASANTE es gratis durante el acceso anticipado, y tenemos pensado mantenerlo gratis cuando salga del acceso anticipado."
- **EN:** "RASANTE is free during Early Access, and we plan to keep it free when it leaves Early Access."
- Nota 1: en inglés propongo "free" en lugar de "free to play". En Steam, "Free to Play" suena a juego gratis con compras adentro.
- Nota 2: el resto del cuestionario habla en singular ("lo hago solo", "me comprometo"). ❓ ¿Querés "tengo pensado" en lugar de "tenemos pensado", para que coincida?

### ¿Por qué acceso anticipado?
- **Actual (en vivo):** "Rasante lo hice solo. El vuelo, el combate y las primeras misiones reales ya se pueden jugar…"
- **Propuesto:** igual, sacando "misiones" por "salidas", que es lo que se juega:
  > Rasante lo hice solo. El vuelo, el combate, las primeras salidas reales y los modos rápidos ya se pueden jugar, gratis. Me interesa saber qué sienten los jugadores al volar y pelear antes de terminar la campaña. El acceso anticipado me permite ajustar los controles, la dificultad y el ritmo con gente jugando de verdad, mientras termino la campaña de 14 misiones, "El cuaderno de Mateo". Me comprometo a seguir trabajando en el juego hasta que salga la campaña completa.
- **EN:**
  > I made Rasante on my own. Flying, combat, the first real sorties and the quick modes are already playable, for free. I want to know how players feel flying and fighting before I finish the campaign. Early Access lets me tune controls, difficulty and pacing with real people playing, while I finish the 14-mission campaign, "El cuaderno de Mateo". I'm committed to keep working on the game until the full campaign is out.

### ¿Cuánto tiempo estará en acceso anticipado?
- **Actual:** "Alrededor de 3 meses, que es lo que calculo para terminar la campaña."
- ❓ ¿Sigue valiendo 3 meses? En el código la campaña está bloqueada ("PRÓXIMAMENTE"). No sé cuánto le falta. Si no estás seguro, propongo:
  > Calculo entre 3 y 6 meses, que es lo que me lleva terminar la campaña. Prefiero tardar un poco más y que salga bien.
  - EN: "I estimate 3 to 6 months, which is what finishing the campaign will take. I'd rather take a bit longer and get it right."

### ¿En qué se diferenciará la versión completa?
- **Actual:** campaña entera, más salidas al Libro de vuelo, arreglos.
- **Propuesto:** sumar que sigue gratis, para que nadie piense que lo completo se paga:
  > La versión completa suma la campaña de historia entera, "El cuaderno de Mateo": 14 misiones con escenas de historia entre ellas, el hangar, los mecánicos y las cartas de Mateo desde las islas. También va a traer más salidas reales al Libro de vuelo, más aviones para los modos rápidos y todos los arreglos y ajustes que salgan de lo que digan los jugadores.
  - EN: "The full version adds the whole story campaign, "El cuaderno de Mateo": 14 missions with story scenes between them, the hangar, the mechanics and Mateo's letters from the islands. It will also bring more real sorties to the Flight Log, more aircraft for the quick modes, and all the fixes and tuning that come from player feedback."
  - ❓ "más aviones para los modos rápidos": hoy se eligen 4 (A-4B, A-4Q, A-4C y Super Étendard), y otros 23 se ven con candado. ¿Está pensado abrirlos? Si no, saco esa parte.

### ¿En qué estado está la versión de acceso anticipado? (el que más cambia)
- **Actual (en vivo):** dice que el Libro de vuelo tiene 5 salidas: Sheffield, Glasgow, Ardent, Plymouth y el 30 de mayo. **Eso no coincide con ninguno de los dos builds:**
  - en el build subido se abren 2 (Belgrano e Invencible);
  - en el código hay 6, y el rescate al Belgrano no figura en el texto.
  - Además, el texto no menciona el tutorial, el Sobrevuelo de las Islas, Vientos del Atlántico, las estampitas ni el ranking, que ya están.
- **Propuesto ES [6]:**
  > Hoy se puede jugar, gratis:
  > - **Tutorial** en 4 etapas: despegar y volar, pelear, la pasada y la vuelta, y las islas.
  > - **Libro de vuelo (modo Historia):** 6 salidas reales de mayo y junio de 1982: el rescate de los náufragos del Belgrano, el Sheffield, la Glasgow, la Ardent, el ataque del 30 de mayo al Invencible y la Plymouth. Cada una arranca con el contexto histórico, te deja elegir el avión real con su carga real (Super Étendard, A-4 Skyhawk en varias versiones, Dagger, Neptune y Learjet) y termina contando lo que pasó de verdad.
  > - **Juego rápido:** POR LA PATRIA (puntaje infinito hasta caer) y CICLO DE MUERTE (objetivos al azar con dificultad creciente), con 4 dificultades y cartas de mejoras para elegir en pleno vuelo; Sobrevuelo de las Islas; y Vientos del Atlántico, para volar libre o pasar por aros.
  > - **Estampitas de Malvinas:** un álbum de 131 figuritas, con temas, cartas, aviones, buques y misiones, que se destapan jugando y cuentan la historia real de cada cosa.
  > - **Ranking** de Steam por modo, por salida y por avión.
  > - El sistema de vuelo completo: vuelo rasante, cañón, bombas que pueden no armarse, nafta y reabastecimiento en vuelo, radar, Sea Harriers y defensas de los buques.
  > - Teclado, mouse, joystick (PlayStation / Xbox) y el HOTAS Thrustmaster T.Flight Hotas X. Español e inglés.
  >
  > Todavía no está: la campaña "El cuaderno de Mateo", que aparece bloqueada en el menú. Lo que "Acerca de este juego" cuenta de la campaña llega con la versión completa.
- **Variante [2]:** cambiar el ítem del Libro de vuelo por:
  > - **Libro de vuelo (modo Historia):** 2 salidas reales: el rescate de los náufragos del Belgrano (3 de mayo de 1982) y el ataque del 30 de mayo al Invencible. Cada una arranca con el contexto histórico, te deja elegir el avión real con su carga real y termina contando lo que pasó de verdad. Las demás salidas se van abriendo con las actualizaciones.
- **EN [6]:**
  > Playable now, for free:
  > - **Tutorial** in 4 stages: takeoff and flying, fighting, the bombing pass and the way back, and the islands.
  > - **Flight Log (Story mode):** 6 real sorties from May and June 1982: the rescue of the Belgrano's survivors, HMS Sheffield, HMS Glasgow, HMS Ardent, the 30 May attack on HMS Invincible and HMS Plymouth. Each one starts with the historical context, lets you pick the real aircraft with its real load (Super Étendard, A-4 Skyhawk in several versions, Dagger, Neptune and Learjet) and ends by telling what really happened.
  > - **Quick Play:** POR LA PATRIA (endless score run) and CICLO DE MUERTE (random targets with rising difficulty), with 4 difficulty levels and upgrade cards picked mid-flight; Islands Flyover; and Atlantic Winds, for free flight or flying through rings.
  > - **Malvinas Stickers:** an album of 131 stickers, covering topics, cards, aircraft, ships and missions, unlocked by playing, each one telling the real story behind it.
  > - **Steam leaderboards** per mode, per sortie and per aircraft.
  > - The full flight system: low-level flying, cannon, bombs that may not arm, fuel and in-flight refueling, radar, Sea Harriers and ship defenses.
  > - Keyboard, mouse, gamepad (PlayStation / Xbox) and the Thrustmaster T.Flight Hotas X. Spanish and English.
  >
  > Not available yet: the story campaign "El cuaderno de Mateo", which shows as locked in the menu. The campaign features described in "About This Game" arrive with the full version.
- **EN [2]**, ítem del Libro de vuelo:
  > - **Flight Log (Story mode):** 2 real sorties: the rescue of the Belgrano's survivors (3 May 1982) and the 30 May attack on HMS Invincible. Each one starts with the historical context, lets you pick the real aircraft with its real load and ends by telling what really happened. More sorties open with updates.
- ❓ En Vientos del Atlántico el código fija el A-4B, y no pude confirmar si aparece el selector. Por eso no prometí aviones en ese modo.
- ❓ Lo de "rescate de los náufragos del Belgrano" lo saqué del nombre de la salida en el juego ("RESCATE AL BELGRANO", con el Neptune y bengalas de humo). Antes de pegarlo, confirmá que la salida cuenta eso.

### ¿Cómo vas a involucrar a la comunidad?
- **Actual:** foros de Steam y noticias. Está bien.
- **Opcional, sumar al final:** "También muestro el desarrollo en Instagram y TikTok (@malvinas.rasante)." / EN: "I also share development on Instagram and TikTok (@malvinas.rasante)."

---

## 2. Acerca de este juego

- **Lo que está en vivo:** arranca en "Un solo objetivo: volar bajo y volver". Los párrafos de presentación que hay en `STEAM_TIENDA.md` ("Hola, soy Matías…", la IA, "No lo hice por dinero…", el de los pilotos y las bombas) **no aparecen en la página pública**.
  - ❓ ¿Los sacaste a propósito? Si querés que vuelvan, ahora que es gratis "No lo hice por dinero sino para despertar curiosidad" cierra mejor que nunca.
- **Características:** hoy la lista habla solo de la campaña, que no está, y no dice nada de lo que se juega ni de que es gratis. Propuesta:
  - ES:
    - **Gratis**, en acceso anticipado.
    - Libro de vuelo: salidas reales de 1982, cada una con su contexto y lo que pasó de verdad.
    - Modos rápidos con cartas de mejoras: POR LA PATRIA, CICLO DE MUERTE, Sobrevuelo de las Islas y Vientos del Atlántico.
    - Estampitas de Malvinas: un álbum de 131 figuritas con la historia real de cada cosa.
    - Ranking de Steam.
    - Flotas, aviones, armamento, misiles y acontecimientos históricamente reales.
    - Próximamente, con la versión completa: la campaña de 14 misiones, con escenas de historia entre misiones, humor de hangar y las cartas de Mateo desde las islas.
  - EN:
    - **Free**, in Early Access.
    - Flight Log: real 1982 sorties, each with its context and what really happened.
    - Quick modes with upgrade cards: POR LA PATRIA, CICLO DE MUERTE, Islands Flyover and Atlantic Winds.
    - Malvinas Stickers: an album of 131 stickers with the real story behind each one.
    - Steam leaderboards.
    - Historically accurate fleets, aircraft, weapons, missiles and events.
    - Coming with the full version: the 14-mission campaign, with story scenes between missions, hangar humor and Mateo's letters from the islands.
- El resto de "Acerca de" (Tero, Fieles de Plata, lo que vas a aprender) no choca ni con lo gratis ni con el estado del juego.

## 3. Descripción corta
- Está bien. Steam ya muestra el precio, así que no hace falta poner "gratis".

## 4. Etiquetas (las 20 que muestra la página hoy)
Hay varias que no coinciden con lo que se juega hoy. ❓ No sé cuáles pusiste vos y cuáles votaron los usuarios. Son sugerencias:
- **Sacaría:**
  - "Cámara lenta", "Apuntar y clic" y "Desplazamiento lateral": no describen el juego.
  - "Inteligencia artificial": en Steam esa etiqueta significa que el juego trata sobre IA, no que se hizo con IA.
  - "Finales múltiples", "Diálogo extenso", "Buena trama" y "Emocionales": dependen de la campaña, que todavía está bloqueada.
- **Sumaría:** Gratis, Pixel art, Un jugador, Aviones o Combate aéreo, Militar, Guerra y Basado en hechos históricos (si Steam la tiene).

## 5. Fuera de los textos (Steamworks)
- Precio "Gratis" en la configuración de la app.
  - ❓ No pude ver cómo está configurado hoy: la página dice "Próximamente".
  - `STEAM_TIENDA.md` advierte: **de gratis no se puede volver a pago**.
- **No prometer logros ni guardado en la nube:** los logros están conectados pero ninguno se dispara, y no hay guardado en la nube en el código.

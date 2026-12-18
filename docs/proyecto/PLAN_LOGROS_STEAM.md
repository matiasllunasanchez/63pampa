# Logros de Steam + ESTAMPITAS: plan

*18/12/2026. Estado: **aprobado por Matías el 18/12 ("dale, arrancá") y construido**. Lo que no decidió quedó con el
valor por defecto de este plan y se cambia en `src/data/logros.js` (ver §6).*

Matías, 18/12: los logros de Steam "van a coincidir varias [estampitas], pero no todas".

## 1. Qué hay hoy

| Pieza | Dónde | Estado |
|---|---|---|
| Álbum | `src/data/album.js` | **132 estampitas**: 16 temas, 69 cartas, 27 aviones, 5 buques, 6 misiones del libro y 9 de fauna |
| Destapar | `game.js` `albumDescubrir(id)` | Guarda en `localStorage` (`rasante_album`) y muestra el aviso abajo a la derecha. No escribe nada en las herramientas (`sinRastro`) |
| Cuándo se destapa | `game.js` | **Temas**: la primera vez que pasa (rasante, sal, hielo, Chancha, radar, misiles a la vista, espoleta dormida…). **Cartas**: al elegirlas en el banco. **Avión**: al cumplir una misión con él o tras 5 min de vuelo (`ALBUM_AVION_S`). **Misión y buque**: al cumplir la salida del libro, o el buque al hundirlo. **Cabina del Harrier**: tras 20 Harrier derribados. **Cabina del A-4**: al terminar el tutorial. **Fauna**: al ver la especie, nunca en el tutorial |
| Logro nativo | `electron/steam.js` `logro(id)` → `steamworks.js` `achievement.activate` | **Ya está cableado** hasta la página: `window.rasanteSteam.logro('API_NAME')` (preload + IPC `steam-logro`). No lo llama nadie |
| Ranking | `electron/steam_ranking.js` (koffi, API plana) | Funciona. Ya tiene el puntero a `ISteamUserStats`: sirve para `StoreStats` si hace falta |
| Steamworks | — | No hay ningún logro cargado. `steam/LEEME.md` los da como pendientes |

## 2. Lo que dice Valve (docs de Steamworks, leídos hoy)

Fuentes: partner.steamgames.com `/doc/features/achievements`, `/…/ach_guide` y `/doc/store/application/demos`.

- **Tope: 100 logros** mientras la app no esté "vetted" (después, hasta 5.000). Los archivados también cuentan. → Las 132 estampitas **no entran todas**. Encaja con lo que dijiste.
- **Ícono**: cuadrado, ideal **PNG de 256×256**. Uno "logrado" en color y uno "sin lograr" en gris. El gris lo puede generar Steamworks solo. Para subirlos todos juntos, los archivos se llaman `API_NAME_ACHIEVED.png` y `API_NAME_UNACHIEVED.png`.
- **Campos**: API name (único), nombre y descripción por idioma (el **inglés es obligatorio**), visibilidad (visible o spoiler/oculto).
- **Sin conexión**: el cliente de Steam guarda el desbloqueo y lo sube cuando vuelve la conexión. No hace falta un caché propio.
- **Hay que publicar** los cambios en Steamworks para que valgan.
- **Demo**: Valve *recomienda desactivar los logros en las demos* (la demo es otra App ID). Para que cuenten, se otorgan después en el juego completo.

Sin verificar:
- si `steamworks.js` 0.4.0 llama a `StoreStats` después de `activate`. Se prueba con `npm run steam:probar` contra la App 480 (Spacewar), que tiene logros de prueba. Si no lo llama, se agrega con koffi como el ranking.
- si la demo y el juego completo comparten el `localStorage` en la misma compu. Los dos se empaquetan como `RASANTE`, pero no lo probé.

## 3. Diseño

### Una sola fuente

Un archivo nuevo, `src/data/logros.js`, con la lista de logros. Cada logro es una de dos clases:

- **ligado a una estampita** (`estampita: 'rasante'`): se activa cuando `albumDescubrir` la destapa. Nombre e ícono salen de la estampita. La descripción dice cómo se gana.
- **suelto** (`regla: …`): un logro sin estampita (hitos, colecciones). Lo dispara una función chica en `game.js`.

**API name** = el id de la estampita, en mayúsculas y con `_`: `rasante` → `RASANTE`, `avion:sky` → `AVION_SKY`, `buque:HMS SHEFFIELD` → `BUQUE_HMS_SHEFFIELD`. Es el mismo id, normalizado. Un test valida que no haya dos iguales y que no pasen de 100.

### Cómo se desbloquea

1. `albumDescubrir(id)` → si la estampita tiene logro → `window.rasanteSteam?.logro(API)`. Sin Steam no hace nada.
2. **Al arrancar** (con Steam activo): se recorre el álbum guardado y se activa todo logro ligado que ya esté destapado. Activar dos veces no hace daño. Esto cubre:
   - a los que destaparon estampitas antes de que existieran los logros (Playtest, amigos);
   - al que viene de la demo, si comparten el guardado.
3. Sin conexión: lo guarda el cliente de Steam y lo sincroniza después. Si Steam está cerrado, el paso 2 lo pone al día la próxima vez que se abra con Steam.
4. Las herramientas (`sinRastro`) no dan logros, igual que hoy con el álbum.

### Demo / NO FULL

- **Demo sin logros**, como recomienda Valve: no se cargan logros en la App de la demo, y la versión NO FULL no llama a `logro`.
- **El álbum en la demo sigue andando** como hoy. Si el jugador compra el juego en la misma compu y el guardado se comparte, los logros le aparecen al abrirlo (paso 2). Eso queda por probar (ver §2).

### Qué estampitas son logro (propuesta)

| Sección | Estampitas | ¿Logro? | Cuántos | Por qué |
|---|---|---|---|---|
| Temas | 16: `rasante` `salitre` `frio` `chancha` `espoletas` `radar` `seadart` `eyeccion` `seacat` `seawolf` `sidewinder` `antiaereo` `misil_exocet` `radar_sue` `cabina_harrier` `cabina_a4` | **Sí, todas** | 16 | Son momentos del juego: "te pasó esto". Son el núcleo |
| Misiones del libro | 6: `r1`…`r6` | **Sí** | 6 | Salidas reales con objetivo claro |
| Buques | 5: Sheffield, Glasgow, Ardent, Invincible, Plymouth | **Sí** | 5 | Hundirlo |
| Aviones | 27 | **Solo los que se vuelan en la v1** | ¿~8–12? | Hay 27 y no todos salen en la primera versión. **Lo decidís vos** |
| Cartas | 69 | **No una por una** | 0 | Son demasiadas y salen al azar en el banco. Van como logros sueltos de colección (abajo) |
| Fauna | 9 | **No una por una** | 0 | Un solo logro suelto: "todas las especies" |

**Logros sueltos** (sin estampita propia). Son ejemplos para que elijas: ninguno está decidido.

| Propuesta | Se gana… |
|---|---|
| `FAUNA_TODA` | al ver las 9 especies |
| `MANIOBRAS_TODAS` | al elegir alguna vez todas las cartas de maniobra (Split-S, Break turn, Yo-yo…) |
| `CARTA_ORO` | al tener una carta de oro (nivel 2) |
| `CARTAS_25` / `CARTAS_TODAS` | al juntar 25 cartas / las 69 |
| `ALBUM_MITAD` / `ALBUM_COMPLETO` | al completar la mitad / el álbum entero |
| `TUTORIAL` | al terminar el tutorial (hoy coincide con `cabina_a4`: ¿uno o dos?) |
| `CICLO_…` / `PATRIA_…` | hitos de km o de ciclos. **Los números los ponés vos** |

**Total estimado: 27 fijos + aviones (8–12) + sueltos (6–10) ≈ 40–50.** Queda margen bajo el tope de 100 para sumar más después.

### Textos ES/EN

- **Nombre**: el de la estampita. El inglés ya existe en `src/data/en/cartas.js` (ej. "EL VUELO RASANTE" → "RASANTE FLIGHT").
- **Descripción**: cómo se gana, corta y sin nombrar teclas. Ej. "Volá pegado al agua por primera vez". La escribo yo en los dos idiomas y la revisás. No lleva datos históricos: esos quedan en la estampita, que ya tiene sus fuentes.
- **Ocultos (spoiler)**: propongo `eyeccion`, `espoletas` y `cabina_harrier`. Decidís vos.

### Íconos

Un script, `tools/iconos_logros.mjs`, que dibuja cada ícono con el mismo arte del álbum (`menus.albumIcono`) sobre un lienzo aparte de 256×256. Saca:

- `steam/logros/API_ACHIEVED.png` (color);
- `steam/logros/API_UNACHIEVED.png` (gris, o dejar que lo genere Steamworks).

Son PNG porque Steam no acepta webp: es la excepción a la regla de las imágenes en webp.

### Steamworks: la parte tuya (manual)

Yo no entro a Steamworks. Te dejo:

- `steam/logros/LISTA.md` con, para cada logro, API name, nombre ES/EN, descripción ES/EN y oculto sí/no, listo para copiar;
- la carpeta de íconos con los nombres que pide la carga en bloque;
- los pasos en `steam/LEEME.md`: *Stats y logros* → cargar → subir íconos → idioma inglés y español → **Publicar**.

## 4. Costo

| Parte | Quién | Esfuerzo |
|---|---|---|
| `data/logros.js` + el test (únicos, ≤100, toda estampita ligada existe) | sesión | ~1 h |
| Engancharlo en `albumDescubrir`, la puesta al día al arrancar, sin logros en NO FULL ni en las herramientas | sesión | ~1 h |
| Probar `activate` + `StoreStats` en la App 480 (abrís Steam vos). Si falta `StoreStats`, agregarlo con koffi | sesión + vos 10 min | ~1 h |
| Reglas de los logros sueltos | sesión | ~1 h, según cuántos elijas |
| Textos ES/EN + `LISTA.md` | sesión, revisás vos | ~1 h |
| Script de íconos + revisarlos | sesión | ~2 h |
| Cargar ~45 logros a mano en Steamworks, en 2 idiomas, y publicar | **vos** | ~1,5–2 h |

**Total: unas 7 h de sesión + unas 2 h tuyas en Steamworks.** No toca el juego en sí: solo agrega llamadas donde ya se destapa el álbum.

## 5. Lo que necesito que decidas

1. ¿Va el corte de la tabla? (los 16 temas, las 6 misiones y los 5 buques sí; las cartas y la fauna por colección)
2. ¿Qué aviones van como logro? (¿los que se vuelan en la v1?)
3. ¿Qué logros sueltos? ¿Y con qué números para CICLO y PATRIA?
4. ¿Demo sin logros, como recomienda Valve?
5. ¿Cuáles van ocultos?

## 6. Lo construido (18/12)

- `src/data/logros.js`: **43 logros**. 16 temas, 6 misiones, 5 buques, 9 aviones (`AVIONES_LOGRO`: A-4B, Dagger, Super
  Étendard, A-4Q, A-4C, Hércules, Pucará, MB-339, Neptune) y 7 sueltos (`FAUNA_TODA`, `MANIOBRAS_TODAS`, `CARTA_ORO`,
  `CARTAS_25`, `CARTAS_TODAS`, `ALBUM_MITAD`, `ALBUM_COMPLETO`). Ocultos: `ESPOLETAS`, `EYECCION`, `CABINA_HARRIER`.
- `src/game.js`: `albumDescubrir` → `logrosAlDia()`. Al arrancar pone todo al día, y reintenta cada 30 s (hasta 10
  veces) lo que Steam no aceptó. Solo en la FULL y con Steam prendido.
- `electron/steam.js` + `steam_ranking.js`: un `StoreStats` propio (koffi) después de cada tanda.
- `npm run steam:logros` (`tools/logros_run.js` + `logros_iconos.html`): escribe `steam/logros/LISTA.md` y los PNG
  de 256×256, logrado y gris, con el mismo dibujo del álbum (`menus.albumIcono`, ahora exportada). Los PNG no van
  al repo: se rehacen con ese mismo comando.
- `tools/unit.js`: los API names son únicos y válidos, no pasan de 100, las estampitas ligadas existen, la
  descripción no nombra teclas, y las reglas de los sueltos se prueban.
- Probado en Electron con un Steam de mentira: al arrancar pide los que corresponden; lo rechazado se reintenta; una
  estampita nueva pide su logro; la NO FULL no llama nada.

**Pendiente:**
- **Tuyo:** cargar los logros en Steamworks y publicarlos (`steam/LEEME.md`, sección *Los logros*).
- **Tuyo, para decidir:** qué aviones van como logro, los hitos de CICLO y PATRIA (todavía no hay ninguno), qué
  logros van ocultos, y los íconos de los sueltos (los elegí a ojo).
- **Sin probar con Steam de verdad:** si el Playtest (5699270) ve los logros de RASANTE (5176190), y si la demo y el
  juego completo comparten el guardado en la misma compu.
- **Íconos:** los buques y los aviones salen finitos, porque son dibujos largos. En los 64 px de Steam se van a ver
  chicos. Si molesta, se puede hacer un recorte especial para los logros.


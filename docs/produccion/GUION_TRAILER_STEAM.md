# Trailer de Steam — guion v1 (para iterar)

Estado: borrador. No hay nada filmado. Lo marcado **¿?** está sin verificar o lo decidís vos.

---

## 1. Herramientas

| Opción | Para qué | Veredicto |
|---|---|---|
| **`npm run trailer`** (la del repo, `docs/produccion/TRAILER.md`) | Filma el juego real cuadro a cuadro con reloj virtual. Usa el piloto `__tr.piloto` y las sondas `__prb`, `__trailerAviones`, `__trailerInmortal`, etc. Con `--sonido` renderiza el audio del juego a wav. Con `--probar` saca una hoja de contactos. | **La principal.** Es la que se usó para el trailer EA del 21/11. |
| `tools/trailer_montaje.js` | Pega los planos, los textos y la música. | Para el armado final. |
| **HyperFrames** (heygen, HTML → MP4) | Placas, títulos animados y la presentación de la campaña. | Ya se usó el 8/10 para el mini trailer de 46 s. Sirve para las placas. |
| **Skill motion-reel** (instalada acá) | Lo mismo que HyperFrames, más una revisión con hojas de contactos y la mezcla a −14 LUFS. | Alternativa a HyperFrames para placas y mezcla. |
| Grabación en vivo (MediaRecorder sobre `#g`, memoria del trailer) | Tomas que el render cuadro a cuadro no resuelva. | Plan B. |
| Browser pane / computer-use / Chrome | Revisar resultados. | No sirven para filmar: no son determinísticos. |
| MCP de video | — | **No hay ninguno conectado.** No hace falta. |

**Flujo propuesto:**
1. Iterar este guion.
2. Con `--probar`, sacar una hoja de contactos con cuadros reales de cada plano, que funciona como storyboard.
3. Render final a 60 fps con `--sonido`.
4. Montaje con la música elegida.

**Hueco detectado:** `tools/trailer_preload.js` no pone `RASANTE_FULL`. O sea que hoy el trailer filma la **demo**:
- solo el A-4B;
- tutorial en orden;
- primera persona "PRÓXIMAMENTE".

Antes de filmar hay que sumarle el flag. Todavía no lo toqué.

## 2. Specs de Steam (partner.steamgames.com/doc/store/trailer)

- **Resolución:** hasta 1920×1080. Es la causa de rechazo más común. Nuestro canvas es 960×540 y se escala ×2 por vecino más cercano.
- **Cuadros y bitrate:** 30 o 60 fps, 5000 Kbps o más.
- **Formato:** .mp4 (o .mov / .wmv).
- **Contenido:** el primer trailer tiene que ser mayormente gameplay.
- **Duración máxima:** no la encontré en la doc de Valve. Propongo unos **90 s**. **¿?**

---

## 3. Guion v1 — ~95 s

**Idea:** volar al ras del mar es lo que se siente primero. Después se abre el juego entero: aprendés, elegís avión, hacés piruetas, revivís salidas reales y te llevás la historia en estampitas.

**Música:** `fiel_de_plata` (3:43), elegida por su arranque épico. Va cortada a 95 s, con los cortes al pulso. Falta marcar dónde arranca la entrada fuerte y dónde cortar. **¿?**

Los textos en pantalla van en mayúsculas cortas, como los carteles del juego.

| # | Tiempo | Imagen (juego real) | Texto en pantalla | Sonido | Cómo se filma |
|---|---|---|---|---|---|
| 1 | 0:00–0:06 | **Gancho.** A-4B pegado al agua, cámara baja, la estela rozando las olas. Sal en el vidrio. | — | El motor solo, y entra la música. | Piloto WASD bajo, `__trailerInmortal`. |
| 2 | 0:06–0:12 | **Despegue del libro de vuelo** con el rótulo tipeándose (lugar, hora, día). | (el rótulo es el texto) | Motor y tipeo. | r6 o r5, los primeros 4,5 s de piloto automático. |
| 3 | 0:12–0:14 | Placa. | **RASANTE** | Golpe de música. | HyperFrames o montaje. |
| 4 | 0:14–0:24 | **Tutorial**, cuatro cortes de ~2,5 s: despegar, cañón contra Harriers con tonel, BRP sobre el casco de práctica, despegue desde Puerto Argentino. | APRENDÉ A VOLAR BAJO **¿?** | Cañón y bomba del juego. | `--sonido`; las etapas tut1–tut4 (en FULL están abiertas). |
| 5 | 0:24–0:34 | **Selector desbloqueado.** Fichas pasando rápido: A-4B, Dagger, Super Étendard, Pucará, Hércules, Neptune, helicópteros… | 26 AVIONES **¿?** | Clicks del menú al pulso. | `__trailerAviones`. **¿?** Si son 26 en catálogo, pero ¿todos son volables en algún modo FULL? |
| 6 | 0:34–0:48 | **Piruetas.** TONEL, SPLIT-S, COBRA, TIRABUZÓN y SALTO DE OLA. Un Sidewinder en la cola, chaff (G) y el misil que se pierde de largo. | MÁS DE VEINTE PIRUETAS (lo dice el propio tutorial) | Misil, chaff y la bala que pasa. | `__prb` / `__mvfilm`, más una sonda del Sidewinder. |
| 7 | 0:48–0:58 | **Rasante y radar.** Entrar bajo el radar, el Sea Dart cruzando, la suelta sobre el buque y la explosión. | DEBAJO DEL RADAR **¿?** | Alarma de radar y bomba. | Poder RASANTE (tecla 6). La suelta quedó afuera del EA porque el buque arranca a 4 km: ¿la filmamos con `__dist`? **¿?** |
| 8 | 0:58–1:10 | **Libro de vuelo.** Búsqueda del Belgrano con el Neptune (mancha de aceite, balsas, humo). Después el Invincible: el último Exocet en EL PULSO, con los A-4C detrás del misil. | SALIDAS REALES DE LA GUERRA **¿?** | Pulso y Exocet. | r6 y r5 (las dos jugables). |
| 9 | 1:10–1:20 | **Estampitas.** El álbum abriéndose y una carta con su panel "EN 1982". Un tema destapado: la Chancha, las bombas que no explotaban o el Sea Dart. | CADA ESTAMPITA CUENTA LO QUE PASÓ **¿?** · 121 ESTAMPITAS | Música sola. | Álbum desde el menú principal, con estado destapado **¿?** (¿hay sonda para destapar todo?). |
| 10 | 1:20–1:26 | **Campaña.** HISTORIA con EL CUADERNO DE MATEO en gris y con candado. Placa de presentación. | **¿? texto tuyo** (la prosa de Mateo espera tu OK) | Música baja. | Menú HISTORIA y una placa en HyperFrames. |
| 11 | 1:26–1:34 | **POR LA PATRIA / CICLO.** El banco de cartas abriéndose, una carta elegida con la carita de quien la dice, el buque prendido fuego y un derribo con eyección. | POR LA PATRIA · CICLO DE MUERTE | La música arriba. | `__bancoAbrir`, `__patria` y `__ciclo`. |
| 12 | 1:34–1:38 | Cierre: logo. | RASANTE · **¿? llamado** (agregar a deseados / ya disponible) | Golpe final. | Placa. |

---

## 4. Preguntas para la v2

1. **Música:** `fiel_de_plata` — ¿lo usamos entero desde 0:00 o empezamos en otro punto?
2. **Duración:** ¿90 s está bien, o preferís uno corto de ~45 s para la cabecera de la tienda?
3. **Campaña:** ¿qué dice la placa del Cuaderno de Mateo, y se muestra el candado o solo la placa?
4. **Selector:** ¿mostramos los 26 aviones aunque haya modos que solo dejan tres?
5. **Idioma:** ¿los textos en español solamente, o también una versión en inglés?
6. **Llamado final:** ¿"agregalo a deseados", "jugá la demo gratis" u otra cosa?
7. **¿Algo que falte?** Por ejemplo el frío y el hielo, el salitre, la Chancha cargando en vuelo o la bomba atascada.

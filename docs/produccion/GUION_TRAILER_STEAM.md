# Trailer de Steam — guion v1 (para iterar)

Estado: v2 (música medida y maqueta de audio). No hay nada filmado. Lo marcado **¿?** está sin verificar o lo decidís vos.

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

## 3. Guion v2 — ~97 s, armado sobre `fiel_de_plata`

**Idea:** primero el tono, con el mar, el despegue real y la historia en las estampitas. En el golpe aparece RASANTE y desde ahí todo es acción.

### La música (medida, no a oído)
Mapa del tema completo (3:43), sacado de la energía por segundo:
- **0:00–0:45:** intro suave y épica; golpes sueltos en 0:31 y 0:39.
- **0:45–1:00:** sube.
- **1:01:** entrada fuerte (+5 dB).
- **1:29:** otro escalón.
- **1:46:** baja.
- **2:15:** entrada grande.
- **2:23–3:14:** el pico.
- **3:26–3:36:** remate.
- **3:37:** final.

Pulso estimado: **0,93 s** (unos 65 o 129 BPM). Es una estimación: los cortes finos se ajustan al oído en el montaje.

**Maqueta de audio:** `trailer/maqueta_musica_v1.m4a` (97,5 s, −14 LUFS). Son cuatro tramos pegados con fundidos de 0,5 s:

| Tramo del trailer | Del tema | Qué es |
|---|---|---|
| A · 0:00–0:31 | 0:00–0:31 | intro épica |
| B · 0:31–0:56 | 1:00–1:25 | la entrada fuerte |
| C · 0:56–1:21 | 2:14–2:39 | la entrada grande |
| D · 1:21–1:37 | 3:25–3:43 | remate y final |

### Planos

| # | Tiempo | Tramo | Imagen (juego real) | Texto en pantalla | Cómo se filma |
|---|---|---|---|---|---|
| 1 | 0:00–0:09 | A | **Gancho.** A-4B pegado al agua, cámara baja, la estela y la sal en el vidrio. | MALVINAS, 1982 **¿?** | Piloto WASD bajo, `__trailerInmortal`. |
| 2 | 0:09–0:18 | A | **Despegue del libro de vuelo** con el rótulo tipeándose (lugar, hora, día). | (el rótulo es el texto) | r6 o r5, los primeros 4,5 s de piloto automático. |
| 3 | 0:18–0:29 | A | **Estampitas.** El álbum y una carta con su panel "EN 1982"; un tema destapado (la Chancha o las bombas que no explotaban). | CADA ESTAMPITA CUENTA LO QUE PASÓ **¿?** | Álbum con estado destapado. **¿?** ¿Hay sonda para destaparlo? |
| 4 | 0:29–0:33 | A→B | Negro y **RASANTE** sobre el golpe que abre la entrada fuerte. | **RASANTE** | Placa. |
| 5 | 0:33–0:41 | B | **Tutorial**, tres cortes de ~2,5 s: cañón contra Harriers con tonel, BRP sobre el casco de práctica, despegue desde Puerto Argentino. | APRENDÉ A VOLAR BAJO **¿?** | tut2–tut4 (en FULL están abiertas). |
| 6 | 0:41–0:48 | B | **Selector desbloqueado**, fichas pasando una por pulso. | 26 AVIONES **¿?** | `__trailerAviones`. |
| 7 | 0:48–0:56 | B | **Piruetas:** TONEL, SPLIT-S, COBRA y SALTO DE OLA. | MÁS DE VEINTE PIRUETAS (lo dice el tutorial) | `__prb` / `__mvfilm`. |
| 8 | 0:56–1:04 | C | **Rasante y radar:** bajo el radar, el Sea Dart cruzando, Sidewinder en la cola, chaff y el misil que se pierde. | DEBAJO DEL RADAR **¿?** | Poder RASANTE (tecla 6) y una sonda del Sidewinder. |
| 9 | 1:04–1:12 | C | **La suelta** sobre el buque y la explosión. | — | ¿Con `__dist`, como en las sondas de bomba? **¿?** |
| 10 | 1:12–1:21 | C | **Libro de vuelo:** la búsqueda del Belgrano (balsas, humo) y el último Exocet en EL PULSO, con los A-4C detrás. | SALIDAS REALES DE LA GUERRA **¿?** | r6 y r5. |
| 11 | 1:21–1:28 | D | **POR LA PATRIA / CICLO:** banco de cartas, carta con su carita, buque en llamas y eyección. | POR LA PATRIA · CICLO DE MUERTE | `__bancoAbrir`, `__patria`, `__ciclo`. |
| 12 | 1:28–1:33 | D | **Campaña:** EL CUADERNO DE MATEO. | **¿? texto tuyo** | Menú HISTORIA y placa. |
| 13 | 1:33–1:37 | D | Logo sobre el final del tema. | RASANTE · **¿? llamado** | Placa. |

---

## 4. Preguntas para la v3

1. **Música:** escuchá `trailer/maqueta_musica_v1.m4a`. ¿Los cuatro tramos funcionan, o algún salto se nota?
2. **Duración:** ¿90 s está bien, o preferís uno corto de ~45 s para la cabecera de la tienda?
3. **Campaña:** ¿qué dice la placa del Cuaderno de Mateo, y se muestra el candado o solo la placa?
4. **Selector:** ¿mostramos los 26 aviones aunque haya modos que solo dejan tres?
5. **Idioma:** ¿los textos en español solamente, o también una versión en inglés?
6. **Llamado final:** ¿"agregalo a deseados", "jugá la demo gratis" u otra cosa?
7. **¿Algo que falte?** Por ejemplo el frío y el hielo, el salitre, la Chancha cargando en vuelo o la bomba atascada.

# CRÉDITOS PENDIENTES

Lo que el juego usa y todavía no está nombrado en la pantalla de créditos (AGRADECIMIENTOS) ni en la tienda.
No es texto del juego: cuando el autor decida cómo y dónde van, se escribe.

## Fuentes

| Fuente | Dónde se usa | Autor | Licencia | Archivo de la licencia |
|---|---|---|---|---|
| Special Elite | detalle de la fila marcada en las cintas de papel de los menús | Brian J. Bonislawsky DBA Astigmatic (AOETI), 2010 | Apache 2.0 | `assets/fonts/special_elite/LICENSE.txt` |
| Caveat (Medium) | la letra a mano de Juan: notas del plano del libro de vuelo y nota histórica | The Caveat Project Authors, 2014 | SIL Open Font License 1.1 | `assets/fonts/caveat/OFL.txt` |
| Special Gothic (variable) | la letra de lectura de casi todo el juego (24/12, en lugar de Otflag Sans) | The Special Gothic Project Authors, 2023 | SIL Open Font License 1.1 | `assets/fonts/special_gothic/OFL.txt` |
| Shadows Into Light Two | el homenaje a los caídos, en la portada (24/12, en lugar de Embolism Spark) | Kimberly Geswein, 2012 | SIL Open Font License 1.1 | `assets/fonts/shadows_into_light_two/OFL.txt` |
| Flexi IBM VGA True | el texto del BIOS en el arranque (21/12, a prueba) | VileR — https://int10h.org | CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/) | `assets/fonts/flexi_ibm_vga/LICENSE.TXT` (+ `README.TXT`) |
| Just Another Hand | hoy sin uso (fue la de Juan hasta el 20/12; va en el build mientras siga en `assets/fonts`) | Brian J. Bonislawsky DBA Astigmatic (AOETI), 2010 | Apache 2.0 | `assets/fonts/just_another_hand/LICENSE.txt` |

Verificado el 20/12/2026 en el texto de cada archivo de licencia; Special Elite y Just Another Hand, además, en los metadatos de su `.ttf`.

Qué pide Apache 2.0 al redistribuir: que vaya una copia de la licencia (ya va: `assets/fonts/**` entra en el build) y que se
conserven los avisos de copyright. Nombrarlas en los créditos (fuente + autor + licencia) es la forma prolija de cumplir el aviso.

Qué pide la OFL 1.1 (Caveat, Special Gothic, Shadows Into Light Two): que la licencia y el aviso de copyright viajen con la fuente (ya va: el `OFL.txt` de cada carpeta) y que la fuente no se venda sola. Usarla dentro del juego está permitido.

OJO Flexi IBM VGA: es **ShareAlike** (CC BY-SA 4.0), no OFL ni Apache. Qué implica el SA para meterla dentro del juego (si alcanza con el crédito o si toca algo más) **no está resuelto**: pregunta abierta para el autor.

### Las que vinieron de 1001fonts (licencias copiadas al repo el 23/12/2026)

El texto de cada una salió del zip original, y la fuente del repo es idéntica (sha256) a la de ese zip.

| Fuente | Dónde se usa | Autor | Qué permite el texto | Lo que no queda cerrado | Archivo de la licencia |
|---|---|---|---|---|---|
| Otflag Sans (Medium) | hoy sin uso y fuera del build (24/12); era la letra de lectura | Oktnum Type Foundry | "1001Fonts Free For Commercial Use License": uso comercial e incluirla en una app, sin ofrecerla como descarga ni modificarla | el texto es de 1001fonts, no de la fundición, que en su página pide una licencia paga para juegos | `assets/fonts/1001fonts-otflag-sans-eula.txt` |
| Kirana (light) | logo y títulos | JVMIYO | "100% free open license", uso personal y comercial | no menciona apps, juegos ni logos registrados | `assets/fonts/License KIRAN Font.txt` |
| Gomarice (Hyouzi Display) | pantallas de idioma y nombre, INSERT del fichín | Goma Shin | el mismo texto de 1001fonts que Otflag | el autor, en su sitio, prohíbe redistribuir la fuente sin permiso | `assets/fonts/1001fonts-hyouzi-display-eula.txt` |
| Mayorice | la letra de Mateo | Khurasan | gratis para uso personal y comercial | no menciona incluirla en un juego | `assets/fonts/simple/Mayorice - More Info.txt` |
| USSR Stencil | hoy sin uso | Anastasia Mihaleva y Jovanny Lemonad | SIL Open Font License 1.1: se puede incluir en cualquier programa | — | `assets/fonts/simple/others/USSR STENCIL - FREE FONT LICENSE.txt` |

| Fuente | Zip de origen | Bajado | sha256 de la fuente |
|---|---|---|---|
| Otflag Sans | https://www.1001fonts.com/download/otflag-sans.zip | 25/07/2026 | `4f83854cdf80…` |
| Kirana | https://www.1001fonts.com/download/kirana.zip | 25/07/2026 | `02e69764ee2a…` |
| Gomarice | https://www.1001fonts.com/download/hyouzi-display.zip | 25/07/2026 | `c9a868f71ee0…` |
| Mayorice | https://www.1001fonts.com/download/mayorice.zip | 25/07/2026 | `a5960868f15a…` |
| USSR Stencil (.otf) | https://www.1001fonts.com/download/ussr-stencil.zip | 13/10/2026 | `565bd84be26a…` |

Cochocib y GlimpR salieron del build el 23/12/2026 (`package.json`): no se dibujaban y su permiso era contradictorio. Los archivos siguen en `assets/fonts/simple/`.

Otflag Sans y Embolism Spark salieron del build el 24/12/2026: las reemplazan Special Gothic y Shadows Into Light Two, bajadas ese día de https://github.com/google/fonts (`ofl/specialgothic`, sha256 `2bbf8bcb6c02…`, y `ofl/shadowsintolighttwo`, sha256 `d2540170b1b1…`). Los archivos viejos siguen en `assets/fonts/`.

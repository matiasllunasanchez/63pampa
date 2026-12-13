# Reenvío a revisión de Steam — notas (8/12/2026, al día con 0.21.0 el 10/12)

Respuesta a la revisión del BuildID 27192102. Lo de abajo va en el campo **Notes** al reenviar (en inglés).
Completar el BuildID nuevo antes de pegarlo.

---

Build: default branch, BuildID 27278290 (Windows x64 and macOS universal).

Fixes for the previous review (BuildID 27192102):

1. English language. Tutorial dialogue and in-flight radio now follow the selected language. The bug was that
   dialogue kept the language from startup; it now always uses the current one. Remaining untranslated lines were
   translated.
   On first launch the game now opens with a language screen (IDIOMA · LANGUAGE), before anything else: choose
   ENGLISH with the D-pad, left stick, arrow keys or mouse, and confirm with (A), START or Enter. If the system language
   is English, ENGLISH is already selected. To change it later: main menu > OPCIONES (OPTIONS) > GENERAL > LENGUAJE
   (LANGUAGE) > ENGLISH. It applies immediately and is saved.

2. Full Controller Support. The nickname screen (shown on first launch, right after the language screen) now has an
   on-screen QWERTY keyboard: move with the D-pad or left stick, (A) types the highlighted key, (B) deletes, START
   confirms (there are also DELETE and DONE keys on screen).

No save file or test account needed: all content is reachable from the main menu. No microtransactions and no
servers of our own; the only online feature is Steam leaderboards (RANKING).

---

Sin verificar (no lo puse en el texto): que TODO el juego, de la instalación a salir, se maneje solo con joystick. Solo se
arregló y probó la pantalla del apodo, que es lo que marcó Steam.

Hecho (10/12): Matías subió la 0.21.0 y la probó en otra Mac; anduvo.
BuildID 27278290 = RASANTE 0.21.0, subido el 10/12 a las 00:47 y activo en default (captura de Steamworks de Matías). El 27252128 del 9/12 quedó atrás.
BuildID 27350807 = RASANTE 0.24.0, subido el 12/12 a las 22:30 (app 5176190). Falta ponerlo en default en Steamworks; no está verificado que esté activo. El Playtest (5699270) recibió el 27351022 a las 22:47.

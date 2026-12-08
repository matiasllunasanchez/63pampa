# Reenvío a revisión de Steam — notas (8/12/2026)

Respuesta a la revisión del BuildID 27192102. Lo de abajo va en el campo **Notes** al reenviar (en inglés).
Completar el BuildID nuevo antes de pegarlo.

---

Build: default branch, BuildID ________ (Windows x64 and macOS universal).

Fixes for the previous review (BuildID 27192102):

1. English language. Tutorial dialogue and in-flight radio now follow the selected language. The bug was that
   dialogue kept the language from startup; it now always uses the current one. Remaining untranslated lines were
   translated.
   To change the language: main menu > OPCIONES (OPTIONS) > JUEGO (GAME) > LENGUAJE (LANGUAGE) > ENGLISH. It applies
   immediately and is saved. If the system language is English, the game already starts in English.

2. Full Controller Support. The nickname screen (shown on first launch) now has an on-screen keyboard: move with the
   D-pad or left stick, (A) types the highlighted key, (B) deletes, START confirms (there are also DELETE and DONE keys
   on screen).

No save file or test account needed: all content is reachable from the main menu. No microtransactions and no
servers of our own; the only online feature is Steam leaderboards (RANKING).

---

Sin verificar (no lo puse en el texto): que TODO el juego, de la instalación a salir, se maneje solo con joystick. Solo se
arregló y probó la pantalla del apodo, que es lo que marcó Steam.

Pendiente de Matías antes de reenviar: subir el build nuevo y probarlo en una Mac recién instalada, desde Steam
(Steam lo pidió: la revisión fue solo en Windows).

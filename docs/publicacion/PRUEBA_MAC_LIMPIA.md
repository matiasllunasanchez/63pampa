# Prueba en una Mac "recién instalada"

Steam revisó el build en Windows y pidió: *"thoroughly test the app through Steam on a fresh macOS
machine, to ensure all dependencies have been met and the app functions as intended"*.

No hace falta formatear la Mac. Un **usuario nuevo de macOS** arranca sin nada tuyo: sin Steam instalado
para ese usuario, sin las partidas ni el apodo guardados, sin preferencias. Es lo más parecido a una
máquina nueva sin tocar la tuya.

## 0. Antes de subir (en tu usuario de siempre)

```bash
bash tools/revisar_mac.sh
```

Revisa el `.app` del depot sin abrirlo: versión, que sea universal (Intel y Apple Silicon), que estén las
librerías de Steam para las dos arquitecturas, que no haya un `steam_appid.txt` adentro y cómo está la
firma. Si marca algo con ✗, no se sube.

## 1. El usuario limpio

1. *Ajustes del Sistema → Usuarios y grupos → Agregar usuario*. Tipo **Estándar** (no administrador:
   así juega la mayoría). Nombre, por ejemplo, `prueba`.
2. Cerrá sesión y entrá con `prueba`. Saltá todo lo que ofrezca el asistente (iCloud, etc.).
3. Bajá Steam de store.steampowered.com, instalalo y entrá con tu cuenta.
4. En la biblioteca, RASANTE → *Propiedades → Betas*: elegí la rama donde está el build nuevo (si está
   en la de por defecto, no hace falta).
5. Instalalo **desde Steam**. No copies el `.app` a mano: la prueba es justamente lo que baja Steam.

## 2. La prueba — con el joystick solo

Conectá el mando (Xbox o PlayStation) **antes** de abrir el juego. Mouse y teclado quietos desde acá
hasta el final, salvo donde dice.

| # | Qué hacer | Qué tiene que pasar | OK |
|---|-----------|---------------------|----|
| 1 | *Jugar* desde Steam | Abre sin carteles de macOS ("no se puede abrir", "dañado", "desarrollador no identificado") | |
| 2 | — | Pide el apodo con el teclado en pantalla; la ayuda de abajo es la del mando | |
| 3 | Escribir un apodo con la cruceta y Ⓐ, borrar una letra con Ⓑ, confirmar con START | Pasa al gabinete | |
| 4 | Esperar el arranque | Se ve el gabinete y llega al menú | |
| 5 | OPCIONES → JUEGO → LENGUAJE → ENGLISH | Todo el menú pasa a inglés; en el gabinete dice INSERT COIN (se ve en el próximo arranque) | |
| 6 | TUTORIAL → STAGE 1, jugar un rato | El Turco habla en inglés; los carteles de controles muestran botones del mando | |
| 7 | Pausa (START) → volver al menú | Todo con el mando | |
| 8 | STICKERS, LEADERBOARD | Se recorren con el mando; el ranking carga (necesita Steam abierto) | |
| 9 | Una misión del libro o un juego rápido hasta el final (ganar o perder) | Pantalla final en inglés, se vuelve al menú con el mando | |
| 10 | QUIT | El juego se cierra del todo (no queda el ícono en el Dock) | |
| 11 | Abrir de nuevo desde Steam | Recuerda el apodo y el idioma; no vuelve a pedir el apodo | |

## 3. Lo que no es con el mando

| # | Qué hacer | Qué tiene que pasar | OK |
|---|-----------|---------------------|----|
| 12 | En el juego, Cmd+Q | Se cierra | |
| 13 | Abrir el `.app` con doble click desde Finder, sin pasar por Steam | Steam lo relanza (o lo abre normal); no queda colgado | |
| 14 | Steam cerrado del todo, abrir el `.app` desde Finder | Abre Steam y el juego, o el juego solo; no se cuelga ni tira error | |
| 15 | Desenchufar el mando en pleno vuelo y volverlo a enchufar | El juego sigue respondiendo al mando | |
| 16 | Volver a tu usuario y borrar `prueba` (*Usuarios y grupos*, *Eliminar usuario*) | — | |

Si alguno falla, anotá el número y qué apareció en pantalla (una foto sirve).

## Lo que ya se sabe

- **Firma de Apple:** el `.app` está firmado solo "ad-hoc", sin Developer ID ni notarización. Lo que
  baja Steam no queda marcado como bajado de internet, así que **en principio** abre igual — el paso 1
  es el que lo confirma. Si macOS lo bloquea, la salida es la cuenta de Apple Developer (USD 99/año) para
  firmar y notarizar.
- **Mac con Intel:** el build es universal, pero si tenés una sola Mac con Apple Silicon, la parte Intel
  queda sin probar.

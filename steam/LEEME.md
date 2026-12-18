# Subir RASANTE a Steam

Todo está armado. Hasta que el juego esté terminado solo hace falta la **parte A**, una sola vez.
La **parte B** es para cuando haya que subir un build.

## A. Una sola vez, en Steamworks (partner.steamgames.com → RASANTE)

1. **App ID:** es el número de la app, en la URL y al lado del nombre.
2. **Depots:** en *SteamPipe → Depots*, dejá **dos**:
   - uno con *Sistema operativo: Windows*;
   - otro con *Sistema operativo: macOS*.
   Si hay uno solo, *Agregar nuevo depot*. Anotá los dos números.
3. **Rama beta:** en *SteamPipe → Builds → Administrar ramas*, creá la rama `beta`. Ponele
   contraseña si querés que solo la vean los que la tengan.
4. **Opciones de lanzamiento:** en *Instalación → General*, cargá dos:
   - *Ejecutable* `RASANTE.exe`, *Sistema operativo* Windows;
   - *Ejecutable* `RASANTE.app`, *Sistema operativo* macOS.
   En *Carpeta de instalación* poné `RASANTE`.
5. **Publicar:** en *Publicar*, publicá esos cambios. Los cambios de Steamworks no valen hasta
   que se publican.
6. **El archivo de configuración:** completá `steam/config.json` con:
   - `appId`, `depotWindows` y `depotMac`;
   - `usuario`, que es tu usuario de Steam (el de login, no el nombre visible).
7. **steamcmd** (la herramienta de Valve para subir), bajado directo de Valve a `~/steamcmd`. El de
   Homebrew no sirve en Mac: el Gatekeeper le traba `Breakpad.framework`.

   ```bash
   mkdir -p ~/steamcmd && curl -sqL https://steamcdn-a.akamaihd.net/client/installer/steamcmd_osx.tar.gz | tar zxvf - -C ~/steamcmd
   ```

## B. Cada vez que se sube un build

1. Subí la `version` del `package.json` (por ejemplo `0.2.0` → `0.3.0`) y anotá en `CHANGELOG.md` qué trae.
   La versión se ve abajo a la derecha del menú principal.
2. Armá los dos depots:

   ```bash
   npm run steam:build
   ```

   Empaqueta la versión FULL (sin PRÓXIMAMENTE) para Windows x64 y Mac universal, con el App ID
   adentro. Deja todo en `steam/contenido/` y escribe los scripts de SteamPipe en `steam/generado/`.
3. Subí:

   ```bash
   npm run steam:subir
   ```

   - La primera vez te pide la contraseña y el código de Steam Guard, en la terminal.
   - Con `rama` vacía (como está) sube sin ponerlo en ninguna rama, y lo ponés en `default` a mano
     (paso 5). Con `rama: "beta"` queda puesto solo en esa rama.
4. **Probar en beta (opcional):** si lo subiste a `beta`, en tu Steam andá a *Biblioteca → RASANTE →
   Propiedades → Betas*, elegí `beta` y abrilo desde Steam.
5. **Pasar a la rama pública:** cuando ande, en *SteamPipe → Builds*, poné ese build en
   `default`. Se hace siempre a mano, nunca desde el script.

## Versión cerrada para amigos y familia (Playtest)

Mientras el juego no se lanza, la prueba cerrada va por **Steam Playtest**: es una app aparte, con
su propio App ID y sus propios depots, y vos elegís quién entra. En `config.json` van los números
del **Playtest**, no los de RASANTE. Lo que sube a `default` del Playtest es lo que bajan ellos.

## La demo pública (colgada de RASANTE)

La demo es otra app de Steam, **hija de RASANTE (5176190)**: sale como botón "Descargar demo" en la página de
RASANTE aunque el juego siga en Próximamente, y es gratis siempre. Lleva la versión **NO FULL**: aviones con
candado (solo el A-4B en elección libre), el tutorial en orden y en el libro de vuelo una salida por avión.

1. **Crearla:** Steamworks → RASANTE → *Todos los paquetes, DLC, demos y herramientas asociados* → **Crear demo**.
   Te da un App ID nuevo. En esa app, *SteamPipe → Depósitos*: un depot para Windows y otro para macOS
   (como en el Playtest).
2. **Los números:** en `steam/config.json`, el bloque `demo` (`appId`, `depotWindows`, `depotMac`).
3. **Armar y subir:** `npm run steam:build:demo` y `npm run steam:subir:demo` (van a `steam/contenido_demo`,
   no pisan el del Playtest). Después, en la demo, el build se pone en `default` a mano.
4. **Revisión:** en la demo, completar la lista para publicar (opciones de lanzamiento, plataformas, mandos),
   pedir la revisión del build y de la página. Aprobada, **no sale sola**: se lanza con el botón, el día que se elija.

## Qué hace Steam dentro del juego

`electron/steam.js`:

- **Cuándo está prendido:** solo en el build de Steam. En `npm start`, `full-demo` y los builds de
  amigos no hace nada.
- **Si Steam está cerrado o algo falla:** el juego arranca igual.
- **Si se abre con doble click en vez de desde Steam:** Steam lo relanza.
- **Overlay** (Shift+Tab): apagado en Windows y en Mac, porque bajaba los FPS. En Mac el juego le
  saca a Steam la inyección del overlay antes de abrir sus procesos.
- **Logros:** salen de `src/data/logros.js` (ver la sección de abajo). El juego los pide cuando se destapa
  la estampita, y al arrancar pide todos los que ya correspondían. Solo en la FULL: la demo no da logros.
- **Probarlo sin empaquetar:** con Steam abierto y logueado,

  ```bash
  npm run steam:probar
  ```

  Si `config.json` no tiene App ID usa el 480 (Spacewar, la app de prueba de Valve).

## Pendiente para el lanzamiento

- **Firma y notarización de Mac:** el `.app` no está firmado con un Developer ID de Apple. Desde
  Steam suele abrir igual, porque Steam no marca la descarga como de internet. Si a alguien no le
  abre, hace falta la cuenta de Apple Developer (USD 99/año) para firmar y notarizar.
- **Precio** (opcional).

## Los logros (una sola vez, y cada vez que cambie la lista)

La lista sale de `src/data/logros.js`; el plan, en `docs/proyecto/PLAN_LOGROS_STEAM.md`.

1. **Generar la lista y los íconos:**

   ```bash
   npm run steam:logros
   ```

   Deja en `steam/logros/` el archivo `LISTA.md` (API name, nombre y descripción en castellano e inglés, si va
   oculto) y dos PNG de 256×256 por logro: `API_ACHIEVED.png` y `API_UNACHIEVED.png`.
2. **Cargarlos:** Steamworks → RASANTE (5176190) → *Stats y logros* → *Logros*. Por cada fila de `LISTA.md`, un
   logro nuevo:
   - *API name* tal cual (en mayúsculas);
   - nombre y descripción en **inglés** (obligatorio) y en **español** (con el selector de idioma);
   - los íconos: hay una carga en bloque que toma los PNG por su nombre;
   - si la fila dice *oculto*, en visibilidad va **spoiler**.
3. **Publicar** (*Publicar*). Sin publicar no valen.
4. **Probar:** con Steam abierto, `npm run steam:probar` y destapar una estampita (por ejemplo, volar al ras).
   El logro tiene que aparecer en tu perfil de RASANTE.
   ⚠ `steam:probar` usa el `appId` de arriba de `config.json`, que hoy es el del **Playtest** (5699270), no el de
   RASANTE (5176190). No está verificado si el Playtest ve los logros de RASANTE: si no aparecen, se prueba con el
   App ID de RASANTE.
5. **La demo:** a la app de la demo **no** se le cargan logros (lo recomienda Valve).

Steam deja hasta 100 logros a una app nueva; `npm run unit` falla si la lista pasa de 100.


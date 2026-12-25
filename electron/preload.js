// Preload: corre en el renderer ANTES de la página, con contextIsolation.
// Por ahora solo marca <body class="electron"> para que el CSS haga que el juego
// llene la ventana (letterbox 16:9, sin header/footer). Es también el punto de
// enganche para exponer la API de Steam (Steamworks) vía contextBridge en la Fase 4.
// EL JUEGO DE VERDAD, no una prueba: las herramientas (tools/smoke.js y los fixtures) abren el juego
// sin este preload. Lo lee render/arranque.js para correr el arranque del fichin, que espera una
// tecla y trabaria a cualquier prueba que apriete teclas apenas carga.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('RASANTE_APP', true);
// EL MODO DEV (8/10): lo pasa electron/main.js como argumento (`yarn start` dev, `yarn start --prod` no)
contextBridge.exposeInMainWorld('RASANTE_DEV', process.argv.includes('--rasante-dev'));
// LA VERSION FULL (src/core/dev.js FULL): `--full` en main.js
contextBridge.exposeInMainWorld('RASANTE_FULL', process.argv.includes('--rasante-full'));
// TODO ABIERTO (src/core/dev.js TODO): `npm run todo`, `--todo` en main.js
contextBridge.exposeInMainWorld('RASANTE_TODO', process.argv.includes('--rasante-todo'));
// EL PACK DE APOYO (src/core/dev.js SUPPORTER): `--supporter-pack` en main.js
contextBridge.exposeInMainWorld('RASANTE_SUPPORTER', process.argv.includes('--rasante-supporter'));
// LA RUEDITA AL REVES (22/12): el desplazamiento «natural» de la Mac (src/core/input.js RUEDA_SIGNO)
contextBridge.exposeInMainWorld('RASANTE_SCROLL_NATURAL', process.argv.includes('--rasante-scrollnatural'));
// OPCIONES -> PANTALLA (src/game.js): pantalla completa o ventana. Lo aplica electron/main.js.
contextBridge.exposeInMainWorld('rasanteVentana', {
  pantallaCompleta: v => ipcRenderer.send('pantalla-completa', !!v),
  // (2/12) completa / ventana / sinbordes: devuelve true si se aplica al reiniciar
  modo: (m, prueba) => ipcRenderer.sendSync('pantalla-modo', String(m), !!prueba),
  tamano: (w, h) => ipcRenderer.send('ventana-tamano', w, h),
  vsync: on => ipcRenderer.send('pantalla-vsync', !!on),
  escala: () => ipcRenderer.sendSync('pantalla-escala'),   // (22/12) la del sistema, sin el zoom de la pagina (render/ctx.js escalaPantalla)
  refresco: () => ipcRenderer.invoke('pantalla-refresco'),   // (22/12) los Hz del monitor donde esta la ventana (LIMITE DE FPS sin vsync)
  vsyncGuardado: process.argv.includes('--rasante-novsync') ? false : true,
  reiniciar: () => ipcRenderer.send('reiniciar'),   // (3/12) cierra y vuelve a abrir el juego (VSYNC, SIN BORDES)
  salir: () => ipcRenderer.send('salir'),   // SALIR del menu: cierra la app entera (electron/main.js)
  rendimiento: texto => ipcRenderer.send('rendimiento-guardar', String(texto)),   // (21/12) <userData>/rendimiento.txt
});
// LOS TEMAS DE music/original, como estan en la carpeta (electron/main.js; los usa systems/audio.js)
contextBridge.exposeInMainWorld('rasanteMusica', {
  original: () => ipcRenderer.sendSync('musica-original'),
  soundtrack: () => ipcRenderer.sendSync('musica-soundtrack'),
  chill: () => ipcRenderer.sendSync('musica-chill'),   // (4/12: VIENTOS DEL ATLANTICO)
  destreza: () => ipcRenderer.sendSync('musica-destreza'),   // (6/12: VIENTOS · DESTREZA)
});
// STEAM (electron/steam.js): logros y si esta conectado. Fuera del build de Steam devuelven false / activo:false.
contextBridge.exposeInMainWorld('rasanteSteam', {
  logro: id => ipcRenderer.sendSync('steam-logro', String(id)),
  estado: () => ipcRenderer.sendSync('steam-estado'),
  // LOS RANKINGS (30/11, electron/steam_ranking.js): asincronicos, devuelven Promise (null sin Steam)
  rankingSubir: lista => ipcRenderer.invoke('steam-ranking-subir', lista),
  rankingBajar: (nombre, modo, desde, hasta) => ipcRenderer.invoke('steam-ranking-bajar', nombre, modo, desde, hasta),
});

window.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('electron');
});

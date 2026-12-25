// MENUS: seleccion de modo, seleccion de avion y el menu de configuracion de mapa [M].
//
// Igual que las demas pantallas: reciben `w`, un snapshot chico de solo lectura. No leen estado
// global ni lo modifican — la seleccion la maneja el input; aca solo se dibuja.
import * as glifos from './glifos.js';
import { control } from './control.js';
import { DEV } from '../core/dev.js';
import { ctx, U, DW as W, DH as H, W as NW, H as NH, px, panel, titleFont, menuFont, descFont, labelFont, uiFont, wrapText, FONT_OTHERS, filaFont, rotuloChicoFont, fuenteCruda, SC, tinta, juanFont, lapiz, grano, GRAFITO_LAPIZ, multiplica } from './ctx.js';
import { drawMira } from './miras.js';
import { marcoPixel } from './unaImagen.js';
import { P, UI } from '../data/palette.js';
import { papel, hojaPegada, albumAbierto, veloLista, cintaAncha } from './papel.js';
import { tituloLogo, anchoTitulo, insignia, estrellita, insigniaCentrada, entra, maquina, chica, altoFila, renglonesChicos, filaMaquina, rotuloParte, LETRA, LETRA_MAQ, letraNombre, letraDetalle, letraPestania, letraNota, maqNombre, maqDetalle } from './estilo.js';
import { PLANES, UNIDADES } from '../data/planes.js';
import { T, getLang, tx, fechaMin } from '../core/i18n.js';   // (fechaMin: las fechas del LIBRO en minuscula, 21/12)
import { nombreMenu, enMayus } from '../data/nombres_menu.js';   // (21/12) maniobras, misiones, cartas, aviones y temas en mayuscula y minuscula: solo en los menus
import { tx as txDato } from '../core/i18n.js';   // (el ingles de las cartas y del album: ver txCarta)
import { CAMPAIGNS } from '../data/campaigns.js';
import { MISSIONS, climaxOf } from '../data/missions.js';
import { LIBRO_VUELO, LIBRO_PROXIMAS } from '../data/libro_vuelo.js';
import { drawLibroPapel } from './libro_papel.js';
import { CREDITO_COSTA } from '../data/libro_mapa.js';
import { caraJuan, renglonesJuan, altoJuan, juanAlLado } from './juan.js';
import { MARCAS } from '../data/album_marcas.js';
import { cuentaJuan } from '../data/juan_notas.js';
import { TUTORIAL_ETAPAS } from '../data/tutorial.js';
import { BANCO, loadoutAt } from '../data/upgrades.js';
import { fmtDate } from '../systems/saves.js';
import { iconoDe, cuadroIcono, iconoEscena, ICONOS } from '../data/iconos_cartas.js';
import { capacidadesDe } from '../data/perfiles.js';
import { CTRL_CATEGORIAS } from '../data/controles.js';
import { cfg } from '../core/state.js';
import { MOVES, COMBO, comboDe, CUALQUIER_MANO } from '../data/moves.js';
import { piruetita } from './piruetita.js';
import { caraDe } from '../data/voces_cartas.js';
import { CONTRARRELOJ } from '../data/contrarreloj.js';   // (21/12: la apuesta del CONTRARRELOJ)
// LA VERSION del package.json: la mete esbuild al armar el bundle (`--define` en build:game; ninguna capa importa de
// fuera de src/). Sin bundle (las pruebas en Node) queda vacia
// eslint-disable-next-line no-undef
const VERSION = typeof __RASANTE_VERSION__ !== 'undefined' ? __RASANTE_VERSION__ : '';
import { descTrozos, descPlano } from '../data/desc_iconos.js';
import { iconoEn, bordeIcono } from './iconos.js';
import { retrato, silueta, busto } from './retratos.js';
import { marcoVoz } from './hud.js';
import { drawMando } from './mando.js';
import { padActivo, padTexto, padInfo, mandoPos, confElegible, confTecElegible, CONFS, CONFS_TEC, tecMia, mandoMio, mioTexto } from '../core/input.js';
import { mio, bMio, nombreCombo } from '../core/mando_mio.js';
import { tec, bTec, nombreTec } from '../core/tec_mio.js';
// (13/12, el autor via DEMO) LOS PIES siguen al ultimo mando que se toco: con joystick, la variante `…Pad` (en
// nomenclatura PlayStation; padTexto la pasa a Xbox o al HOTAS)
const pie = k => padActivo() ? padTexto(T(k + 'Pad')) : T(k);
// EL PIE CON LOS BOTONES DIBUJADOS (25/12, el autor: "en todos lados el grafico del boton del control en uso, no texto"): parte el texto de `pie` en
// «boton  que hace» y dibuja el boton del aparato que se esta usando. Lo que no empieza con un boton queda como texto. Centrado en `cx`, con la letra puesta
const PIE_TECLA = /^((?:\[?(?:[◄►▲▼←→↑↓<>✕◯□△]|ENTER|ESC)\]?|\/|flechas|arrows|cruceta|d-pad|tocar|tap)(?:\s+(?:\[?(?:[◄►▲▼←→↑↓<>✕◯□△]|ENTER|ESC)\]?|\/|tocar|tap))*):?\s+(.*)$/;
const PIE_FLECHA = { '◄': '←', '►': '→', '▲': '↑', '▼': '↓', '<': '←', '>': '→' };
export function partesPie(txt, pad) {
  return String(txt).split(/\s+·\s+|\s{3,}/).filter(Boolean).map(s => {
    const m = PIE_TECLA.exec(s.trim()); if (!m) return { gl: [], rot: s.trim() };
    const q = m[1].replace(/flechas|arrows|cruceta|d-pad/, '▲ ▼').replace(/[[\]/]|tocar|tap/g, ' ').trim().split(/\s+/).map(x => PIE_FLECHA[x] || x), fl = q.filter(x => /[←→↑↓]/.test(x)), ot = q.filter(x => !/[←→↑↓]/.test(x));
    const gl = [...(fl.length ? glifos.glifosDe(pad ? 'cruceta ' + fl.join(' ').replace(/←/g, '◄').replace(/→/g, '►').replace(/↑/g, '▲').replace(/↓/g, '▼') : fl.join(' · '), pad) : []), ...ot.flatMap(x => glifos.glifosDe(pad ? padTexto(x) : x, pad))];
    return { gl: gl.filter(g => g.k !== 'sep'), rot: m[2] };
  });
}
function dibujaPie(k, cx, y, h = 9) {
  const pad = padActivo(), P2 = partesPie(T(pad ? k + 'Pad' : k), pad), letra = ctx.font, col = ctx.fillStyle, SEP = 14;
  const an = P2.map(p => { const g = p.gl.length ? glifos.medir(p.gl, h) + 4 : 0; ctx.font = letra; return [g, ctx.measureText(p.rot).width]; });
  let x = cx - (an.reduce((s, [a, b]) => s + a + b, 0) + SEP * (P2.length - 1)) / 2;
  P2.forEach((p, i) => { if (p.gl.length) glifos.dibujar(p.gl, x, y - h * 0.78, h, 0); ctx.font = letra; ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(p.rot, x + an[i][0], y); x += an[i][0] + an[i][1] + SEP; });
  ctx.textAlign = 'center';
}

// ELECCION DE AVION — la pantalla previa de CICLO DE MUERTE y POR LA PATRIA. Usa los MISMOS
// roles tipograficos que el lobby (logotipo / rotulo / nombre / texto corrido), para que las dos
// pantallas se lean como el mismo juego y no como dos menus distintos.
// OJO CON LOS CUERPOS: esta pantalla se dibuja en la grilla de DISEÑO (320x180) y el menu de
// modos en coordenadas NATIVAS (480x270). Un mismo numero de px NO se ve igual en las dos: aca
// hay que dividir por U (1.5). Por eso el logotipo va en 18 y alla en 26.
export function drawMenu(w) {
  panel();
  // LA PANTALLA DEL AVION, REORDENADA (16/10, el autor: "el logo a la derecha, POR LA PATRIA mas arriba y
  // mas grande, sin ELEGI TU AVION, mejor distribucion, las vidas distintas, y lugar para un panel de
  // detalle"). Dos columnas: a la izquierda el modo, el avion con sus flechas, su nombre y su linea, y
  // abajo la dificultad con el escuadron DIBUJADO (un avioncito por vida); a la derecha, el panel de la
  // FICHA del avion. El logo, chico arriba a la derecha como en los submenus (viaja desde ahi).
  if (logoListo()) logoHacia(LOGO_SUB.der - LOGO_SUB.ancho / 2, LOGO_SUB.pie, LOGO_SUB.ancho, 1 / U);
  const L = AVION_UI;
  // EL MODO, arriba a la izquierda y grande: es DONDE ESTAS
  tituloLogo(enMayus(w.gameMode === 'cycle' ? T('modeCycle')
    : w.gameMode === 'arena' ? T('modeArena')
    : w.gameMode === 'pasadas' ? T('modePasada') : T('modeSurvival')), L.x, L.modoY, HOJA_TIT / U, P.acento);   // (22/12: el titulo del logo, sin raya)
  ctx.textAlign = 'left';

  // EL AVION, quieto y FLOTANDO (16/10, el autor: "deja de moverlos, que floten nomas" — las hojas
  // animadas no salian bien). La ilustracion de siempre a 1:1 (390 px = 130 de diseño, sin suavizar); el
  // HERCULES, mas grande, con su ilustracion horneada a 588 (196 de diseño, tambien 1:1): se tiene que
  // notar que es otro tamaño de avion, y estirado se pixelaba.
  // (un avion PROXIMAMENTE, data/planes_proximos.js: silueta, candado y ficha; sin configuracion)
  const pl = w.proximo || PLANES[w.selPlane];
  const cx = L.colX + L.colW / 2;
  // LA GRANDE (16/10, el autor: "aprovechar el espacio y agrandar los aviones"): todos tienen su ilustracion
  // horneada a 495 px (165 de diseño a 1:1; el Hercules a 540, 180) — mas grandes sin estirar nada
  // LA FRANJA DE LA FUERZA primero (ver `franjaFuerza`): el avion se centra en lo que queda libre debajo
  const pieFranja = franjaFuerza(pl, L.x, L.ficha.y, L.ficha.x - 8 - L.x);
  const base = pl.proximo ? (pl.silueta ? PLANES.find(p => p.key === pl.silueta) : pl.src ? pl : null) : pl;
  const img = base && selGrande(base);
  const ilus = img && img.complete && img.naturalWidth ? img : base && base.ready ? base.img : null;
  if (ilus) {
    const PW = ilus.naturalWidth / 3, PH = ilus.naturalHeight / 3;
    const smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    // (PROTOTIPO, 17/12: con APILADO prendido el horneado se achica a la izquierda y el apilado va a la derecha)
    const apOn = APILADO.on && apilado(base), apY = (pieFranja + L.ficha.y + L.ficha.h) / 2;
    if (apOn) { ctx.save(); ctx.translate(cx - PW * 0.3, apY); ctx.scale(0.6, 0.6); ctx.translate(-cx, -apY); }
    // (17/10, el autor: "que no lo tape el cuadro… centralo en el contenido libre que tiene"): centrado entre el
    // pie de la franja y el pie de la ficha
    // LA FLOTADA (17/12, el autor via DEMO: "que flote mas natural"): antes un seno solo (1,3 rad/s, ±1,5) y se notaba el
    // vaiven de maquina. Ahora dos senos de periodos que no se repiten juntos (7,3 s y 4,1 s) para subir y bajar, una deriva
    // lenta de costado (11,7 s) y, con FLOTA_CABECEO, un cabeceo de menos de un grado que sigue a la subida: sube con la nariz
    // apenas arriba, baja con la nariz abajo — como un avion en el aire, no un cartel colgado
    const tf = w.t, Wf = Math.PI * 2;
    const yF = Math.sin(tf * Wf / 7.3) * 1.6 + Math.sin(tf * Wf / 4.1 + 1.7) * 0.7;
    const vyF = Math.cos(tf * Wf / 7.3) * 1.6 * Wf / 7.3 + Math.cos(tf * Wf / 4.1 + 1.7) * 0.7 * Wf / 4.1;   // la velocidad de la subida
    const xF = Math.sin(tf * Wf / 11.7 + 0.6) * 1.2;
    const ya = (pieFranja + L.ficha.y + L.ficha.h) / 2 - PH / 2 + (FLOTA.vieja ? Math.sin(tf * 1.3) * 1.5 : yF);
    // BLOQUEADO (prod, 17/11): en gris, apagado, con el candado arriba — se recorre pero no se elige
    // (PROXIMAMENTE: la silueta, en negro con el borde apenas marcado)
    if (pl.proximo) { ctx.save(); ctx.filter = 'brightness(0) drop-shadow(0 0 0.6px #4a5a62)'; ctx.globalAlpha = 0.85; }
    else if (w.bloqueado) { ctx.save(); ctx.filter = 'grayscale(1) brightness(0.55)'; ctx.globalAlpha = 0.35; }
    // SIN TEMBLOR (13/12, el autor via DEMO: "mientras flota, tiembla a los costados"): la flotada es un seno y daba
    // posiciones de MEDIO pixel del lienzo; sin suavizado, cada cuadro el muestreo comia o duplicaba otra fila de la
    // ilustracion y los bordes titilaban. Se clava la esquina al pixel entero del LIENZO (la escala del contexto): la
    // ilustracion se mueve de a un pixel suyo, entera, y la flotada se sigue viendo suave.
    // EL BALANCEO (17/12, el autor via DEMO: "un balanceo leve", no un alabeo de verdad): el dibujo entero se mece ±1,5° con
    // su propio ritmo (5,9 s, otro que el de la subida), sumado al cabeceo
    const balanceo = FLOTA.balanceo ? Math.sin(tf * Wf / 5.9 + 0.9) * 1.5 : 0;
    const cab = ((FLOTA.cabeceo ? -vyF * 0.35 : 0) + balanceo) * Math.PI / 180;   // (cabeceo: grados por px/s; ±0,8° como mucho)
    if (cab) { ctx.save(); ctx.translate(cx + xF, ya + PH / 2); ctx.rotate(cab); ctx.translate(-(cx + xF), -(ya + PH / 2)); }
    // LISO (17/12, el autor via DEMO: "se mueve rarisimo, todo trabado"): clavado al pixel, la deriva de ±1,2 y la subida
    // avanzaban a saltos de un pixel del lienzo (dos de pantalla) cada medio segundo, y con el balanceo el redondeo se hacia
    // en el espacio GIRADO (M.a sin M.c): el avion saltaba. Ahora la posicion y el giro van con decimales y el dibujo se
    // muestrea SUAVIZADO ('high'): sin saltos y sin el titileo de filas del 13/12 (ese venia de muestrear al vecino)
    if (FLOTA.liso && !FLOTA.vieja) {
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(ilus, cx + xF - PW / 2, ya, PW, PH);
    } else {
    const M = ctx.getTransform(), px = Math.round(M.a * (cx + (FLOTA.vieja ? 0 : xF) - PW / 2) + M.e), py = Math.round(M.d * ya + M.f);
    ctx.drawImage(ilus, (px - M.e) / M.a, (py - M.f) / M.d, Math.round(PW * M.a) / M.a, Math.round(PH * M.d) / M.d);
    }
    if (cab) ctx.restore();
    if (w.bloqueado) ctx.restore();
    if (apOn) { ctx.restore(); drawApilado(apOn, cx + PW * 0.24, apY + 4, w.t); }
    ctx.imageSmoothingEnabled = smooth;
    if (w.bloqueado) candado(cx, ya + PH / 2 - 4, typeof w.bloqueado === 'string' ? w.bloqueado : T('avionBloqueado'));
  }
  // flechas de seleccion (parpadean), a los costados del avion
  ctx.textAlign = 'center';
  ctx.fillStyle = Math.sin(w.t * 6) > 0 ? P.ink : P.dim; ctx.font = 'bold 13px monospace';
  // PEGADAS AL AVION (16/10, el autor): a los costados de lo que se ve, no en el borde de la columna — la
  // ilustracion trae aire a los lados, asi que se cuelgan del 80% de su ancho
  const PWa = ilus ? ilus.naturalWidth / 3 : L.colW, dxa = PWa * 0.4 + 6;
  const ay = ilus ? (pieFranja + L.ficha.y + L.ficha.h) / 2 + 4 : L.avionY + 4;   // a media altura del avion
  ctx.fillText('<', cx - dxa, ay); ctx.fillText('>', cx + dxa, ay);

  // LA FICHA DEL AVION (a la derecha): el marco y su rotulo. El contenido —cifras, historia, carga— llega
  // con su propio item; hoy el lugar queda armado y con la linea del avion de respaldo.
  const F = L.ficha;
  // (21/12) pegada con cinta, distinta por avion y nunca como la de la franja; abajo y a la izquierda no lleva cinta ni punta: ahi estan
  // los iconos, las teclas y la hoja de al lado
  hojaPegada(F.x, F.y, F.w, F.h, { dobla: false, k: 2 / 3, id: 'avion|' + pl.key, evita: ['fuerza|' + (pl.escuadron || pl.arma), FRANJA_SIN], sin: ['bl', 'br', 'b', 'l'] });
  // EL NOMBRE COMPLETO encabeza la ficha (16/10, el autor: "el nombre donde esta FICHA DEL AVION")
  const nombre = (pl.nombre && (pl.nombre[getLang()] || pl.nombre.es)) || pl.name;
  // LA FRANJA DE LA FUERZA (17/10, el autor: "un cuadro tipo franja horizontal que muestre el escudo, diga de que
  // fuerza es, y debajo el detalle"): arriba de la columna del avion, a la altura del tope de la ficha. El
  // escudo a 1:1 (tools/escudos.py), al lado el nombre de la fuerza y debajo su detalle (data/planes.js
  // UNIDADES). Antes el escudo iba solo y el texto comun del Fenix se repetia en la ficha de cada avion.
  ctx.textAlign = 'left'; ctx.fillStyle = UI.sello; ctx.font = menuFont(9);
  ctx.fillText(nombre, F.x + 6, F.y + 11, F.w - 12);
  // la linea corta del avion (lo que es en el juego) y abajo SU HISTORIA: de donde salio, que se le hizo y
  // como se uso en la guerra (`ficha` en data/planes.js; si un avion no la trae, queda la linea sola)
  ctx.font = labelFont(6);
  let lx = F.x + 6;
  ctx.fillStyle = UI.tintaBaja;
  ctx.fillText(pl.desc[getLang()] || pl.desc.es, lx, F.y + 21, F.x + F.w - 6 - lx);
  const ficha = pl.ficha && (pl.ficha[getLang()] || pl.ficha.es);
  FICHA_INFO.max = 0;
  {   // (la ficha de la guerra puede faltar; la CONFIGURACION se dice siempre)
    // en JOSEFIN SANS (16/10, el autor: "otra font mas comoda de leer"): la de esténcil en mayusculas no se leia
    // (21/12, el autor: "en los aviones tambien, maquina de escribir"): la historia, a maquina y en tinta
    ctx.fillStyle = UI.tinta; ctx.font = fuenteCruda('SpecialElite', FICHA_MAQ);
    // SE DESPLAZA (16/10, el autor: "las flechas arriba/abajo van en el texto de la derecha; si es largo, una
    // flecha arriba o abajo tipo barra para leerlo completo"): se parte en renglones, se ven los que entran y
    // `w.scroll` (las flechas, en game.js) dice desde cual. Si no entra entero, la barra a la derecha.
    // EL PIE DE LA FICHA es la CONFIGURACION (13/11, el autor: "como footer debajo de la descripcion, el texto
    // por detras, y que el scroll deje ver todo"): el texto corre por detras del pie, pero el desplazamiento se
    // cuenta hasta el borde de arriba del pie — el ultimo renglon siempre se puede subir hasta verse entero
    const LH = FICHA_MAQ * 1.25, y0 = F.y + 31, anchoT = F.w - 18, fondo = F.y + F.h - FICHA_PIE;
    const lineas = ficha ? renglones(ficha, anchoT).map(t => ({ t })) : [];
    const caben = Math.floor((fondo - 4 - y0) / LH) + 1;
    FICHA_INFO.max = Math.max(0, lineas.length - caben);
    const desde = Math.max(0, Math.min(FICHA_INFO.max, w.scroll | 0));
    // (el recorte termina en el pie: lo que no entra no se pinta encima de los iconos — se baja con el scroll)
    ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y + 24, F.w, fondo - 2 - (F.y + 24)); ctx.clip();
    for (let i = 0; i < caben + 2 && desde + i < lineas.length; i++) {
      const l = lineas[desde + i];
      ctx.fillStyle = l.rot ? UI.sello : UI.tinta;
      ctx.fillText(l.t, F.x + 6, y0 + i * LH);
    }
    ctx.restore();
    ctx.fillStyle = P.foam;
    if (FICHA_INFO.max > 0) {
      const bx = F.x + F.w - 6, top = F.y + 30, bot = fondo - 3;
      ctx.fillStyle = UI.renglon; ctx.fillRect(bx - 0.5, top + 6, 1, bot - top - 12);   // el riel
      const alto = (bot - top - 12) * caben / lineas.length, pos = (bot - top - 12 - alto) * desde / FICHA_INFO.max;
      ctx.fillStyle = UI.sello; ctx.fillRect(bx - 1, top + 6 + pos, 2, alto);       // la barra
      const fl = (y, abajo, on) => { ctx.fillStyle = on ? UI.sello : UI.renglon; ctx.beginPath();
        if (abajo) { ctx.moveTo(bx - 2.5, y - 2); ctx.lineTo(bx + 2.5, y - 2); ctx.lineTo(bx, y + 1.5); }
        else { ctx.moveTo(bx - 2.5, y + 2); ctx.lineTo(bx + 2.5, y + 2); ctx.lineTo(bx, y - 1.5); }
        ctx.fill(); };
      fl(top + 2, false, desde > 0); fl(bot - 1, true, desde < FICHA_INFO.max);
    }
  }

  // LA CONFIGURACION DEL AVION (13/11, el autor: "un panel separado, con iconos y un hover"): una tira de
  // iconos debajo del avion — los dibujos de las cartas —, con su rotulo corto y, al pasar el mouse, el detalle
  if (!pl.proximo) panelCapacidades(pl, { x: L.ficha.x + 1, y: L.ficha.y + L.ficha.h - FICHA_PIE, w: L.ficha.w - 2, h: FICHA_PIE - 1 }, w.mouse);

  // PIE: una sola linea de teclas (mitad de cuerpo: es ayuda, no contenido)
  ctx.textAlign = 'center'; ctx.fillStyle = '#7d8f95'; ctx.font = labelFont(4.5);
  dibujaPie('selKeys', W / 2, H - 6, 7);
}
/** EL CANDADO de un avion bloqueado (prod): arco y cuerpo, centrado en (cx, cy), con su rotulo debajo. */
function candado(cx, cy, txt) {
  ctx.save();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(cx, cy - 6, 5.5, Math.PI, 0); ctx.lineTo(cx + 5.5, cy - 1); ctx.moveTo(cx - 5.5, cy - 6); ctx.lineTo(cx - 5.5, cy - 1); ctx.stroke();
  ctx.fillStyle = '#0a0f12'; ctx.fillRect(cx - 9, cy - 1, 18, 14);
  ctx.fillStyle = P.ink; ctx.fillRect(cx - 8, cy, 16, 12);
  ctx.fillStyle = '#0a0f12'; ctx.fillRect(cx - 1, cy + 3, 2, 5);
  ctx.textAlign = 'center'; ctx.font = labelFont(7); ctx.fillStyle = P.ink;
  ctx.fillText(txt, cx, cy + 24);
  ctx.restore();
}
/** Un rotulo corto centrado en `cx`: si no entra en `ancho`, en DOS renglones partido en el espacio mas cercano
 *  al medio (con la fuente activa). */
function rotulo2(txt, cx, y, ancho) {
  if (ctx.measureText(txt).width <= ancho || txt.indexOf(' ') < 0) { ctx.fillText(txt, cx, y, ancho); return; }
  const mid = txt.length / 2;
  let corte = -1;
  for (let i = 0; i < txt.length; i++) if (txt[i] === ' ' && (corte < 0 || Math.abs(i - mid) < Math.abs(corte - mid))) corte = i;
  ctx.fillText(txt.slice(0, corte), cx, y, ancho);
  ctx.fillText(txt.slice(corte + 1), cx, y + 3.4, ancho);
}
/** La maquina de escribir de la eleccion de avion (21/12): la historia de la ficha y el detalle de la franja. */
// (21/12, el autor via DEMO: "texto mas chico en esta zona"): el detalle de los iconos arranca en 4.6, no en el cuerpo de la ficha
const FICHA_MAQ = 5.1, FRANJA_MAQ = 3.9, CAP_MAQ = 4.6, CAP_MAQ_MIN = 3.9;
/** El alto del pie de la ficha: la tira de la CONFIGURACION. */
const FICHA_PIE = 24;
/** La tira de capacidades del avion `pl` (data/perfiles.js capacidadesDe) en el rectangulo `R` (el pie de la
 *  ficha), con el texto de la historia corriendo por detras. `m` = el mouse en la grilla de diseño ({x, y, on}). */
/** `kb` (opcional, ELEGI TU AVION del libro): { sel, abre } — el item marcado con el TECLADO (o el mando) y si su
 *  detalle esta abierto; manda igual que el mouse. */
function panelCapacidades(pl, R, m, kb, libro = false) {
  const caps = capacidadesDe(pl, getLang(), { libro });
  if (!caps.length) return;
  // el fondo del pie, casi opaco: lo que corre por detras se adivina, no se lee encima de los iconos
  ctx.fillStyle = '#ddd1b4'; ctx.globalAlpha = 0.95; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.globalAlpha = 1;
  ctx.fillStyle = UI.renglon; ctx.fillRect(R.x + 3, R.y, R.w - 6, 0.6);   // la raya que lo separa del texto
  const paso = (R.w - 4) / caps.length, S = Math.min(10, paso - 3), yI = R.y + 2;
  // EL FOCO (13/11, el autor: "que el item se corra hacia la izquierda y a la derecha la seccion de texto; cuando
  // se quita el foco vuelve al listado normal"): con el mouse sobre el pie, la pieza que queda debajo — contada
  // con las posiciones de la lista normal, asi moverse por el pie va pasando de una a otra — se dibuja sola a la
  // izquierda y su detalle a la derecha, adentro del mismo pie. Sin mouse encima, la lista.
  let sobre = -1;
  if (m && m.on && m.x >= R.x && m.x <= R.x + R.w && m.y >= R.y && m.y <= R.y + R.h)
    sobre = Math.max(0, Math.min(caps.length - 1, Math.floor((m.x - R.x - 2) / paso)));
  const kSel = kb && kb.sel >= 0 ? kb.sel % caps.length : -1;
  if (kSel >= 0 && kb.abre) sobre = kSel;
  const icono = (c, x, y, tam) => {
    if (!(CARTAS_IMG.complete && CARTAS_IMG.naturalWidth)) return;
    const { sx, sy, l } = cuadroIcono(Math.max(0, ICONOS.indexOf(c.icono)));
    const suave = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;   // 128 → 11: achicado, no pixelado
    // lo que NO tiene: en gris y apagado, sin tachar (13/11, el autor: "con baja opacidad solamente se entiende")
    if (!c.ok) { ctx.filter = 'grayscale(1)'; ctx.globalAlpha = 0.35; }
    ctx.drawImage(CARTAS_IMG, sx, sy, l, l, x, y, tam, tam);
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = suave;
  };
  if (sobre >= 0) {
    const c = caps[sobre], ancho = 22;
    ctx.fillStyle = UI.sello; ctx.globalAlpha = 0.2; ctx.fillRect(R.x + 1, R.y + 1, ancho, R.h - 1.5); ctx.globalAlpha = 1;
    icono(c, Math.round(R.x + 1 + ancho / 2 - S / 2), yI, S);
    ctx.textAlign = 'center'; ctx.font = labelFont(3.2); ctx.fillStyle = UI.sello;
    rotulo2(c.r, R.x + 1 + ancho / 2, yI + S + 3.6, ancho - 1);
    // A MAQUINA, como la ficha (21/12, el autor via DEMO: "Yes, typewriter"): arranca en el cuerpo de la ficha y
    // achica de a decimas hasta que entra entero en el pie (el mas largo, el Mirage, queda en 4.3: mas que la franja)
    ctx.textAlign = 'left'; ctx.fillStyle = UI.tinta;
    let tam = CAP_MAQ, lineas;
    for (;; tam = Math.round((tam - 0.1) * 10) / 10) {
      ctx.font = fuenteCruda('SpecialElite', tam); lineas = renglones(c.t, R.w - ancho - 7);
      if (lineas.length * tam * 1.15 <= R.h - 2 || tam <= CAP_MAQ_MIN) break;
    }
    const LH = tam * 1.15, y0 = R.y + R.h / 2 - (lineas.length * LH) / 2 + tam * 0.8;
    lineas.forEach((l, k) => ctx.fillText(l, R.x + ancho + 4, y0 + k * LH));
    return;
  }
  // el SELECTOR del teclado: el recuadro amarillo sobre el item marcado (antes de abrir su detalle)
  if (kSel >= 0) { ctx.strokeStyle = UI.sello; ctx.lineWidth = 0.7; ctx.strokeRect(R.x + 2 + paso * kSel + 0.4, R.y + 0.8, paso - 0.8, R.h - 1.4); }
  caps.forEach((c, i) => {
    const cx = R.x + 2 + paso * (i + 0.5);
    icono(c, Math.round(cx - S / 2), yI, S);
    ctx.textAlign = 'center'; ctx.font = labelFont(3.2); ctx.fillStyle = c.ok ? UI.tinta : '#9a8e74';
    rotulo2(c.r, cx, yI + S + 3.6, paso - 1);
  });
}
/** LA FRANJA DE LA FUERZA del avion `pl` en (x, y), de ancho `w`: fondo como el de la ficha, el escudo a la
 *  izquierda y a su derecha el nombre de la fuerza (naranja el Fenix, acento los demas) y el detalle. */
const FRANJA_SIN = ['r'];   // (a la derecha esta la ficha del avion)
function franjaFuerza(pl, x, y, w) {
  const id = pl.escuadron || pl.arma, U_ = UNIDADES[id];
  if (!U_) return y;
  const lang = getLang(), esc = escudo(id), hay = !!(esc && esc.complete && esc.naturalWidth);
  const ew = hay ? esc.naturalWidth / 3 : 0, eh = hay ? esc.naturalHeight / 3 : 0;
  const tx = x + 4 + (hay ? ew + 5 : 0), tw = x + w - 4 - tx;
  // el detalle de la unidad (el Fenix) o, si no tiene, cuantos hubo y cuantos se perdieron de este avion
  const det = (U_.detalle && (U_.detalle[lang] || U_.detalle.es)) || (pl.guerra && (pl.guerra[lang] || pl.guerra.es));
  ctx.font = fuenteCruda('SpecialElite', FRANJA_MAQ);   // (21/12) a maquina, como la ficha
  const lineas = det ? renglones(det, tw) : [];
  // el aire de abajo como el de la ficha (21/12, DEMO: "antiaérea." casi tocaba el borde): 4.5 bajo el ultimo renglon
  const LH = FRANJA_MAQ * 1.2, h = Math.max(eh + 6, lineas.length ? 13.5 + (lineas.length - 1) * LH + 4.5 : 11);
  hojaPegada(x, y, w, h, { k: 2 / 3, id: 'fuerza|' + id, sin: FRANJA_SIN });   // (21/12, el autor: "aca tambien bordes ambos con cinta")
  if (hay) {
    const smooth = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(esc, x + 4, y + (h - eh) / 2, ew, eh);
    ctx.imageSmoothingEnabled = smooth;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = id === 'fenix' ? '#b4500c' : UI.sello; ctx.font = menuFont(6);
  ctx.fillText(U_.nombre[lang] || U_.nombre.es, tx, y + 8, tw);
  ctx.fillStyle = UI.tinta; ctx.font = fuenteCruda('SpecialElite', FRANJA_MAQ);
  lineas.forEach((l, i) => ctx.fillText(l, tx, y + 13.5 + i * LH));
  return y + h;
}
/** LOS ESCUDOS de la ficha (assets/ui/escudo_<id>.png, los arma tools/escudos.py): se piden una vez. Las
 *  rutas van escritas enteras porque tools/build_web.py las embebe buscando el texto. */
const RUTA_ESCUDO = { fenix: '../assets/ui/escudo_fenix.png', faa: '../assets/ui/escudo_faa.png', armada: '../assets/ui/escudo_armada.png' };
const ESCUDOS = {};
function escudo(id) {
  if (!RUTA_ESCUDO[id]) return null;
  if (!ESCUDOS[id]) { ESCUDOS[id] = new Image(); ESCUDOS[id].src = RUTA_ESCUDO[id]; }
  return ESCUDOS[id];
}
/** Hasta donde se puede desplazar la ficha que se dibujo (renglones de mas): game.js acota las flechas con esto. */
export const FICHA_INFO = { max: 0 };
/** Parte `txt` en renglones que entran en `ancho` con la fuente activa. */
function renglones(txt, ancho) {
  const out = []; let linea = '';
  for (const p of String(txt).split(' ')) {
    if (linea && ctx.measureText(linea + ' ' + p).width > ancho) { out.push(linea); linea = p; }
    else linea = linea ? linea + ' ' + p : p;
  }
  if (linea) out.push(linea);
  return out;
}
/** La ilustracion GRANDE del avion que se dibuja al doble (el Hercules): seleccion_grande.png, al lado de
 *  la de siempre. Se pide la primera vez y queda en cache; mientras no carga, la normal. */
const SEL_GRANDE = new Map();
// SPRITE STACKING, PROTOTIPO (17/12, pedido via DEMO): las capas horizontales del modelo (tools/blender/apilar.py →
// assets/planes/<carpeta>/apilado.png, una tira de capas de abajo hacia arriba) dibujadas una encima de otra a 1 px,
// girando, al lado del horneado. Solo el A-4B por ahora. `__apilado(true)` lo prende; `APILADO.fps` lo mide. QUITAR o
// quedarselo segun lo que diga el autor
export const APILADO = { on: false, giro: 0.55, aplasta: 0.52, escala: 0.95, paso: 0.85 };   // (paso: 0,85 = cos del mismo angulo que da el aplastado)
const apCache = new Map();
function apilado(pl) {
  if (!pl || pl.key !== 'sky') return null;
  let c = apCache.get(pl.key);
  if (!c) {
    c = { img: new Image(), capas: null }; apCache.set(pl.key, c);
    c.img.onload = () => {
      const h = c.img.naturalHeight, n = Math.round(c.img.naturalWidth / 79), w = c.img.naturalWidth / n;
      c.capas = [];
      for (let j = 0; j < n; j++) { const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(c.img, j * w, 0, w, h, 0, 0, w, h); c.capas.push(k); }
    };
    c.img.src = '../assets/planes/a4-skyhawk/apilado.png';
  }
  return c.capas ? c : null;
}
function drawApilado(c, x, y, t) {
  const A = APILADO, ang = t * A.giro, k = A.escala;
  const n = c.capas.length, w = c.capas[0].width, h = c.capas[0].height;
  for (let j = 0; j < n; j++) {
    ctx.save();
    ctx.translate(x, y + (n / 2 - j) * A.paso * k);
    ctx.scale(k, k * A.aplasta); ctx.rotate(ang);
    ctx.drawImage(c.capas[j], -w / 2, -h / 2);
    ctx.restore();
  }
}
if (typeof window !== 'undefined') window.__apilado = (on = true, o = {}) => { APILADO.on = !!on; Object.assign(APILADO, o); return JSON.stringify(APILADO); };

// SONDA (17/12): `__flota(true)` prende el cabeceo de la propuesta B — QUITAR al elegir
export const FLOTA = { cabeceo: false, vieja: false, balanceo: true, liso: true };
// ('a' / 'b' / 'ab' = A con balanceo / 'bb' = B con balanceo)
if (typeof window !== 'undefined') window.__flota = (m, liso = true) => { FLOTA.liso = liso; FLOTA.cabeceo = m[0] === 'b'; FLOTA.balanceo = m.length === 2; FLOTA.vieja = m === 'vieja'; return m; };
function selGrande(pl) {
  let im = SEL_GRANDE.get(pl.key);
  if (!im) { im = new Image(); im.src = pl.src.slice(0, pl.src.lastIndexOf('/') + 1) + 'seleccion_grande.png'; SEL_GRANDE.set(pl.key, im); }
  return im;
}
// ---------- LA DIFICULTAD (POR LA PATRIA y CICLO DE MUERTE, 16/10) ----------
// Una pantalla propia, DESPUES de elegir el avion (el autor: "una pantalla dedicada a la dificultad y
// listo"): las cuatro en lista, con la misma fila compacta que se despliega del resto de los menus, y la
// marcada muestra su escuadrilla.
// LA BASE (22/12, el autor: "armar un aeropuerto [...] y cada vez qe vamos de facil par abajo vamos quitando aviones", "la del hangar";
// y antes, "los aviones como cruces hay qe mejorarla, y titulo deja solo DIFICULTAD"): la plataforma con el hangar abierto antes de
// amanecer (assets/photos/base_dificultad.png, 480 x 270) y tu avion estacionado, uno por vida. Los que sobran salen carreteando; al
// subir la opcion, vuelven marcha atras. El avion es `estacionado.png` (tools/blender/armar_estacionados.py), en los pixeles del fondo.
export const DIF_ROWS = { y0: 92, rh: 23, headH: 12 };
// Los OCHO LUGARES, en tres filas que siguen la trompa: [x, y del piso, tamaño del cuadro, desde cuantos aviones se usa]. Siempre se
// va el de ADELANTE de cada fila, asi ninguno pasa por arriba de otro. Con uno solo queda el del cuadro pintado.
const BASE_LUGARES = [[226, 126, 0, 3], [306, 146, 0, 6], [386, 167, 1, 8], [205, 166, 2, 3], [293, 189, 2, 6], [378, 211, 2, 8], [262, 236, 3, 1], [372, 264, 3, 6]];
// LOS GIGANTES (Hercules, Neptune, Chinook) tienen su propio acomodo, mas abierto: a escala miden el doble que un caza y ahi se tapaban
const BASE_LUGARES_G = [[222, 127, 0, 3], [314, 151, 0, 6], [414, 177, 1, 8], [200, 181, 1, 3], [316, 211, 2, 6], [440, 243, 2, 8], [244, 250, 3, 1], [404, 292, 3, 6]];
const BASE = { suelo: 14, grande: 200, baja: 0.26, lejos: 330, sale: 1.3, vuelve: 0.9, farol: 262 };   // (baja: cuanto baja la pantalla por px de rodaje)
const baseImg = new Map(), baseU = BASE_LUGARES.map(() => 0);
// LA GENTE Y LAS BANDERAS (22/12, el autor: "ponerle pilotos interactuando con los aviones o mecanicos, banderas argentinas"): figuras sueltas
// de assets/photos/base_gente/ (tools/blender/armar_gente_base.py). [archivo, x, y del piso, tamaño, espejo, de que avion es].
// El que es de un avion esta con el mientras no sale; los que quedarian en el camino del carreteo tambien se corren. Sin avion (null), se queda.
const GENTE = { cw: 48, ch: 36, piso: 30, se_va: 0.25 };   // (se_va: en que fraccion de la salida ya no esta)
const BASE_GENTE = [
  ['piloto_saluda', 330, 117, 0, false, null], ['mecanico_carro', 420, 128, 0, false, null],
  ['mecanico_trapo', 268, 130, 0, false, 0], ['escalera', 216, 167, 1, false, 3], ['mecanico_rodilla', 176, 176, 1, false, 3],
  ['piloto_casco', 232, 178, 1, false, 3], ['tambor', 334, 170, 1, false, 1], ['senalero', 446, 146, 1, false, null],
  ['tractor', 176, 218, 2, false, null], ['mecanico_trapo', 321, 221, 2, false, 6], ['carro', 226, 252, 2, false, null],
  ['mecanico_rodilla', 246, 254, 2, false, null], ['piloto_casco', 311, 253, 2, true, null],
];
const BASE_GENTE_G = [
  ['mecanico_trapo', 274, 138, 0, false, 0], ['piloto_saluda', 352, 116, 0, false, null], ['senalero', 466, 146, 1, false, null],
  ['mecanico_rodilla', 150, 196, 1, false, 3], ['tractor', 156, 230, 2, false, null], ['piloto_casco', 264, 200, 1, false, 3],
  ['carro', 178, 262, 2, false, null], ['mecanico_rodilla', 198, 264, 2, false, null], ['mecanico_trapo', 328, 264, 2, false, null],
];
const SIN_ESCALERA = ['uh1h', 'bell212', 'puma_ej', 'puma_pna', 'a109'];   // (los helicopteros se suben desde el piso)
const BANDERA = { x: 262, y: 96, cw: 48, ch: 80, ax: 8, piso: 76, n: 6, fps: 7 };
let baseT = 0, baseDesde = 0;
function imgBase(src) {
  let im = baseImg.get(src);
  if (!im) { im = new Image(); im.src = src; baseImg.set(src, im); }
  return im.complete && im.naturalWidth ? im : null;
}
/** La base con `n` aviones `pl`. `baseU` = cuanto salio cada uno (0 en su lugar, 1 afuera). */
function drawBase(pl, n) {
  const ahora = performance.now(), dt = Math.min(0.05, (ahora - baseT) / 1000), entra = ahora - baseT > 300;
  baseT = ahora;
  if (entra) { baseDesde = ahora; BASE_LUGARES.forEach((l, i) => { baseU[i] = n >= l[3] ? 0 : 1; }); }
  const fondo = imgBase('../assets/photos/base_dificultad.png'), farol = imgBase('../assets/photos/base_dificultad_farol.png');
  const av = imgBase(pl.src.slice(0, pl.src.lastIndexOf('/') + 1) + 'estacionado.png');
  if (!fondo) { baseDesde = ahora; return; }
  const cw = av ? av.naturalWidth / 4 : 144, ch = av ? av.naturalHeight : 120, gigante = cw > BASE.grande, lugares = gigante ? BASE_LUGARES_G : BASE_LUGARES;   // (la tira de un gigante trae el cuadro mas grande)
  const suave = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = Math.min(1, (ahora - baseDesde) / 250);   // (aparece sobre la foto de los menus)
  const aparece = ctx.globalAlpha, gente = f => imgBase('../assets/photos/base_gente/' + f + '.png');
  ctx.drawImage(fondo, 0, 0, NW, NH);
  const lona = gente('bandera_hangar'); if (lona) ctx.drawImage(lona, 0, 0, NW, NH);
  lugares.forEach(([x, y, k, min], i) => {
    baseU[i] = n >= min ? Math.max(0, baseU[i] - dt / BASE.vuelve) : Math.min(1, baseU[i] + dt / BASE.sale);
    const d = Math.round(BASE.lejos * baseU[i] * baseU[i]);
    // LOS CALZOS quedan en el piso del que se fue
    if (d > 20) for (const q of [-14, 12]) { px(x + q, y - 3 + q * BASE.baja, 5, 3, '#26303c'); px(x + q, y - 3 + q * BASE.baja, 4, 2, '#c79a3c'); }
  });
  // de atras para adelante, todo junto: los aviones, la gente, el mastil y el farol. Cada cosa es [y del piso, como se dibuja]
  const cosas = [];
  if (av) lugares.forEach(([x0, y0, k], i) => {
    const d = Math.round(BASE.lejos * baseU[i] * baseU[i]), x = x0 + d, y = Math.round(y0 + d * BASE.baja);
    if (x < NW + cw / 2) cosas.push([y, () => ctx.drawImage(av, k * cw, 0, cw, ch, x - cw / 2, y - ch + BASE.suelo, cw, ch)]);
  });
  for (const [f, x, y, k, espejo, de] of gigante ? BASE_GENTE_G : BASE_GENTE) {
    const im = gente(f), a = de === null ? 1 : Math.max(0, 1 - baseU[de] / GENTE.se_va);
    if (!im || a <= 0 || (f === 'escalera' && SIN_ESCALERA.includes(pl.key))) continue;
    cosas.push([y, () => {
      ctx.save(); ctx.globalAlpha = aparece * a; ctx.translate(x, y - GENTE.piso); if (espejo) ctx.scale(-1, 1);
      ctx.drawImage(im, k * GENTE.cw, 0, GENTE.cw, GENTE.ch, -GENTE.cw / 2, 0, GENTE.cw, GENTE.ch); ctx.restore();
    }]);
  }
  const mastil = gente('bandera_mastil'), B = BANDERA;
  if (mastil) cosas.push([B.y, () => ctx.drawImage(mastil, (Math.floor(ahora / 1000 * B.fps) % B.n) * B.cw, 0, B.cw, B.ch, B.x - B.ax, B.y - B.piso, B.cw, B.ch)]);
  if (farol) cosas.push([BASE.farol, () => ctx.drawImage(farol, 0, 0, NW, NH)]);
  cosas.sort((a, b) => a[0] - b[0]).forEach(c => c[1]());
  // el velo, solo detras de la lista: los aviones quedan con su luz
  const g = ctx.createLinearGradient(0, 0, NW * 0.5, 0);
  g.addColorStop(0, 'rgba(10, 13, 15, 0.84)'); g.addColorStop(0.5, 'rgba(10, 13, 15, 0.6)'); g.addColorStop(1, 'rgba(10, 13, 15, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, NW, NH);
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = suave;
}
let baseN = 0;
export function drawDificultad(w) {
  const rows = [...w.difs.map((d, i) => ({ i })), { back: true }], lang = getLang();
  if (w.difs[w.sel]) baseN = w.difs[w.sel].aviones;   // (en ATRAS, quedan los de la ultima)
  drawBase(w.pl, baseN || w.difs[0].aviones);
  drawRowMenu({ sel: w.sel, rows, t: w.t }, 'difTitulo', r => r.back ? { name: T('menuBack'), desc: T('difAtras') }
    : { name: w.difs[r.i][lang] || w.difs[r.i].es, desc: w.difs[r.i].aviones === 1 ? T('difAvion') : T('difAviones', { n: w.difs[r.i].aviones }) },
  { ...DIF_ROWS, sinVelo: true });
}

/** LA GEOMETRIA de la pantalla del avion (grilla de diseño 320x180). */
const AVION_UI = {
  x: 16, modoY: 26,
  colX: 2, colW: 184, avionY: 100, avionW: 112, grande: 2.1, nombreY: 112,
  difY: 160,
  ficha: { x: 190, y: 40, w: 114, h: 126 },
};
// PORTADA y MENU DE MODOS: se dibujan en coordenadas NATIVAS (NW x NH = 480x270), no en la grilla
// de diseño como el resto de los menus. Motivo: son pantallas de puro texto sobre una ilustracion,
// y a resolucion nativa cada letra dispone de 1.5x mas pixeles → se ven mas NITIDAS y permiten
// cuerpos mas chicos sin empastarse. (En la grilla de diseño, ademas, los cuerpos impares caian en
// medio pixel al escalar por 1.5 y salian blandos.)

// GEOMETRIA de las filas del menu de modos, en coordenadas NATIVAS. Se EXPORTA porque el click
// tambien la necesita (game.js traduce el toque a fila): duplicarla a mano ya rompio el click.
// rh subio de 30 a 36 al agrandar la descripcion: con la fuente proporcional, sus ascendentes
// trepaban hasta la linea de base del NOMBRE de arriba y las dos lineas se tocaban.
// Cada fila ocupa ~33 px (nombre en `y`, descripcion en y+14, resalte de y-13 a y+20). Con la
// entrada de ARENA son SEIS, y con el paso viejo (y0 86, rh 36) la ultima caia en y=266: la
// descripcion se salia de los 270 de alto. El toque tactil lee estos mismos numeros, asi que
// ajustarlos aca reubica tambien las zonas tocables.
// …y con CINEMATICAS son SIETE: con y0 78 / rh 31 la ultima caia en 264 y "Cerrar el juego"
// quedaba cortada abajo (se vio en la captura). La cuenta del peor caso es `y0 + 6*rh + 20 <= 270`
// —el 20 es lo que baja el resalte por debajo del nombre—: 72 + 174 + 20 = 266, adentro. El paso
// 29 es el mismo minimo de JUEGO RAPIDO y PRUEBAS, el que no pega la descripcion de una fila al
// nombre de la siguiente.
// …y 96 desde el LOGO (12/10, el autor: "mas abajo"): el marco del fichin tapa el borde de arriba y el
// logo quedaba pegado al brillo del bisel. Hoy son CINCO filas (con MODO DEV): 96 + 4*29 + 20 = 232.
// …y 36 (13/10, el autor: "mas separacion entre los bloques resaltables"): el resalte mide 30 y con
// paso 29 se tocaban. 96 + 4*36 + 18 = 258.
// …y SIN MODO DEV LA LISTA BAJA UNA FILA (16/10, el autor, mirando el juego de verdad: "mira donde
// esta el rojo"). Las cuentas de arriba son con CINCO filas; el juego empaquetado tiene CUATRO (MODO
// DEV es solo de desarrollo) y SALIR quedaba con un hueco vacio abajo. Bajando una fila, la ultima cae
// donde cae en dev (96 + 4*36 = 132 + 3*36) y el logo se reacomoda solo en el hueco de arriba.
// …y SIN EL ROTULO «MODOS DE JUEGO» (16/10, el autor: "se explican solos") la lista sube 16.
// …y SIN DEV, 20 MAS ARRIBA (16/10, el autor: "demasiado espacio entre el primer punto y el logo"): la
// lista arranca donde arrancaba en dev, y abajo queda el aire que deja la fila de MODO DEV que no esta.
export const MODE_ROWS = { y0: DEV ? 80 : 96, rh: 25 };   // (13/12, el autor: "RECONTRA SEPARADOS" con la letra chica: 36 → 25)
/** Los rangos verticales de cada fila del menu principal tal como se dibujaron ({a, b} en coordenadas de
 *  mundo): con las filas compactas la altura depende de cual esta marcada. Lo lee el toque de game.js. */
export const MODE_HIT = [];

// EL LOGO (12/10, el autor): el SVG que diseño — RASANTE, la linea, las tres estrellas y las Malvinas —
// reemplaza al texto en Kirana de la portada y del selector de modo. En el ambar de siempre (P.acento,
// escrito en el SVG). Salio de assets/rasante_logofinal.svg sin la placa que lo envolvia (venia con las
// letras CALADAS en un rectangulo blanco) y con el viewBox recortado al dibujo. Si no cargo, el texto
// de siempre: la portada nunca queda sin nombre.
//
// SE RECORTA SOLO AL CARGAR. Cada exportacion del SVG trae otra mesa de trabajo —la segunda llego con el
// lienzo al DOBLE de ancho y el logo en la mitad izquierda, y se dibujaba chico y corrido del centro—,
// asi que en vez de confiar en el viewBox se rasteriza una vez en grande, se mide lo opaco y se guarda
// SOLO eso. Cualquier exportacion nueva calza sola.
const LOGO = new Image();
let LOGO_C = null, LOGO_K = 0.214;   // el logo recortado (canvas) y su alto / ancho
LOGO.onload = () => {
  const nw = LOGO.naturalWidth || 300, nh = LOGO.naturalHeight || 150;
  const RW = 2400, RH = Math.round(RW * nh / nw);
  const c = document.createElement('canvas'); c.width = RW; c.height = RH;
  const g = c.getContext('2d'); g.drawImage(LOGO, 0, 0, RW, RH);
  const d = g.getImageData(0, 0, RW, RH).data;
  let x0 = RW, y0 = RH, x1 = -1, y1 = -1;
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    if (d[(y * RW + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return;   // vacio: queda el texto de respaldo
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  LOGO_C = document.createElement('canvas'); LOGO_C.width = w; LOGO_C.height = h;
  LOGO_C.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
  LOGO_K = h / w;
};
LOGO.src = '../assets/ui/logo_rasante.svg';
const logoListo = () => !!LOGO_C;
/** El logo centrado en `cx`, con la BASE (el pie de las estrellas) en `yPie` y `ancho` px nativos. */
function drawLogo(cx, yPie, ancho) {
  const alto = ancho * LOGO_K;
  const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;   // vector: suave, no pixelado
  ctx.drawImage(LOGO_C, Math.round(cx - ancho / 2), Math.round(yPie - alto), ancho, alto);
  ctx.imageSmoothingEnabled = s;
}

// EL LOGO QUE VIAJA (16/10, el autor: "cuando entro a un submenu, el logo achicarlo y ponerlo a la
// derecha, con una transicion acorde"). Cada pantalla dice DONDE lo quiere (centro, pie, ancho) y el logo
// va hasta ahi en un fundido de posicion y tamaño: de la portada al menu se achica en el lugar, del menu a
// un submenu se va chico a la derecha, y al volver regresa al centro. Si la pantalla anterior no dibujaba
// logo (se viene del juego), aparece directo donde va. El reloj es de pared: el menu no tiene `dt`.
const LOGO_VIAJE = 9;   // rapidez del acercamiento (exponencial): ~0,35 s para llegar
let logoR = null, logoUltT = 0;
function logoHacia(cx, yPie, ancho, k = 1) {
  const ahora = performance.now();
  const dt = Math.min(0.1, (ahora - logoUltT) / 1000);
  if (!logoR || ahora - logoUltT > 250) logoR = { cx, yPie, ancho };
  else {
    const k = 1 - Math.exp(-dt * LOGO_VIAJE);
    logoR.cx += (cx - logoR.cx) * k; logoR.yPie += (yPie - logoR.yPie) * k; logoR.ancho += (ancho - logoR.ancho) * k;
  }
  logoUltT = ahora;
  // `k`: la pantalla que dibuja en la grilla de DISEÑO (320x180, la del avion) pasa 1/U — el logo guarda
  // su lugar en coordenadas nativas, asi el viaje entre una escala y otra no salta
  drawLogo(logoR.cx * k, logoR.yPie * k, logoR.ancho * k);
}
/** EL LOGO DE LOS SUBMENUS: chico, arriba a la derecha (alineado al borde derecho de las rayas, NW - 30). */
const LOGO_SUB = { ancho: 92, pie: 34, der: NW - 30 };
function tituloSub() {
  if (!logoListo()) { ctx.fillText(T('title'), NW / 2, 40); return; }
  logoHacia(LOGO_SUB.der - LOGO_SUB.ancho / 2, LOGO_SUB.pie, LOGO_SUB.ancho);
}

/** EL TITULO DE LOS MENUS con el logo, donde antes iba RASANTE en Kirana a `px` con la base en `yBase`:
 *  las LETRAS del logo quedan a la misma altura que las del texto (las estrellas cuelgan por debajo). */
function titulo(cx, yBase, px) {
  if (!logoListo()) { ctx.fillText(T('title'), cx, yBase); return; }
  const altoL = px * 1.24;                      // las letras son ~58% del logo y la mayuscula ~72% del cuerpo
  drawLogo(cx, yBase - px * 0.72 + altoL, altoL / LOGO_K);
}

export function drawTitle(w) {
  ctx.textAlign = 'center';
  if (logoListo()) logoHacia(NW / 2, 68, 230);
  else { ctx.fillStyle = P.acento; ctx.font = titleFont(34); ctx.fillText(T('title'), NW / 2, 62); }   // logotipo: Kirana
  // "BATALLA POR MALVINAS · ATLANTICO SUR · 1982", CHICO Y ABAJO, arriba del homenaje (12/10, el autor):
  // debajo del logo competia con el; aca es el contexto del homenaje, que es donde se lee.
  ctx.fillStyle = P.ink; ctx.globalAlpha = 0.55; ctx.font = '6px monospace';
  ctx.fillText(T('subtitle'), NW / 2, NH - 60); ctx.globalAlpha = 1;
  // HOMENAJE: es lo ultimo que se lee antes de empezar, y va en la manuscrita — es la razon de
  // ser del juego, no un pie de pagina (ver docs/REFERENCIAS.md). Antes vivia perdido abajo de
  // la pantalla de eleccion de avion.
  ctx.fillStyle = P.ink; ctx.globalAlpha = 0.8; ctx.font = fuenteCruda('ShadowsTwo', 15);   // (24/12) a mano, como su letra de antes (Embolism Spark), con las tildes de verdad
  ctx.fillText(T('homage'), NW / 2, NH - 42); ctx.globalAlpha = 1;
  if (Math.sin(w.t * 3.2) > -0.35) {                       // parpadeo lento: invita sin apurar
    ctx.fillStyle = P.acento; ctx.font = labelFont(11);    // mas chico: no le gana al homenaje
    ctx.fillText(T('pressStart'), NW / 2, NH - 22);
  }
  // el idioma dejo de estar aca: ahora vive en OPCIONES, dentro del menu de modos
}

// Cuerpo del texto corrido del menu. Las proporcionales tienen la x mas baja que el monospace,
// asi que necesitan mas cuerpo que los 7px de antes para verse del MISMO tamaño — no es que el
// texto sea "mas grande". Si se cambia la familia (FONTS.desc en ctx.js), reajustar aca.
const DESC_PX = 15;

// BANCO DE PRUEBAS: cada renglon del menu sale con una familia distinta y su nombre al costado,
// para compararlas en el tamaño y sobre el fondo reales. DESC_TRY = null vuelve todas a la fuente
// fija (FONTS.desc en ctx.js). Los cuerpos van por familia: comparar todas al mismo "px" engaña,
// porque la altura de la x cambia mucho de una a otra.
const DESC_TRY = null;   // FONT_OTHERS para volver a comparar una familia por renglon
const TRY_PX = { ShadowsTwo: 15, GlimpRThin: 14, GlimpRThinItalic: 14, SmoothElegant: 16 };
const rowFamily = i => DESC_TRY ? DESC_TRY[i % DESC_TRY.length] : null;
/** Fuente de la descripcion `i`. Se usa para MEDIR y para DIBUJAR — el resalte de la fila se
 *  ajusta al contenido, asi que si los dos lados no usan la misma, el recuadro deja de calzar. */
const rowFont = i => {
  const f = rowFamily(i);
  return f ? uiFont(f, TRY_PX[f] || 15, '') : filaFont(FILA_PX);
};
// LA LINEA DE DETALLE en Operation Napalm (FONTS.fila), "mas chica y con mas espacio" (autor, 13/10):
// cuerpo 12 en vez de 15 y aire entre letras. El espaciado entra en la MEDICION del resalte tambien,
// por eso las dos cosas pasan por `ponFila` y se apagan despues con `sacaFila`.
// UN TERCIO MAS CHICO (13/12, el autor: "unos puntos, un tercio mas chico", el menu principal y los secundarios): el
// nombre de la fila pasa de 12 a 8 y el detalle de 10 a 7; las filas guardan su alto (el mouse sigue calzando)
const FILA_PX = 7, FILA_ESPACIO = '1px';
const NOMBRE_PX = LETRA.nombre, DESC_DY = 10, CURSOR_FONT = 'bold 7px monospace';
// EN LA CINTA DE PAPEL, A MAQUINA (20/12, el autor: "probemos con esta para los menus en la parte blanca de abajo aver com queda",
// y antes: "con el fondo papel creo qe no tiene sentido"): el detalle de la fila marcada va en Special Elite, en tinta. Fuera del
// papel (las filas sin marcar que muestran su detalle) sigue la de siempre
const CINTA_PX = LETRA_MAQ.detalle;
// CON LA INSIGNIA (22/12) la descripcion baja dos puntos: entre el nombre y ella pasa la linea. Sobre la foto va en la letra del menu
// (el autor, 22/12: "se junta demasiado con el texto de abajo, quizá debería ser amarillo todo" / "o estar más espaciado"): las dos
// cosas. AIRE_INS es lo que la fila abierta deja de mas antes de la siguiente
const DESC_INS = 12, DESC_FOTO_PX = LETRA.detalle, AIRE_INS = 6;
function ponFila(i, papel = false) {
  if (papel && !DESC_TRY) { ctx.font = fuenteCruda('SpecialElite', CINTA_PX); ctx.letterSpacing = '0px'; return; }
  ctx.font = rowFont(i); ctx.letterSpacing = DESC_TRY ? '0px' : FILA_ESPACIO;
}
function sacaFila() { ctx.letterSpacing = '0px'; }

/** El logotipo del selector de modo, mas chico que en la portada (autor, 3/10: "mas chico"). */
const MODE_TITULO_PX = 16;

export function drawModeSelect(w) {
  veloLista();
  const { y0: yLista } = MODE_ROWS;
  // EL MISMO AIRE ARRIBA Y ABAJO DEL LOGO (autor, 3/10): del borde de arriba a RASANTE, lo mismo
  // que de RASANTE a "ELEGI MODO DE JUEGO". Se mide con la fuente cargada —las alturas de Kirana y
  // GlimpR no son las del monospace de respaldo— y el logo se acomoda en el medio del hueco.
  // (el tope ya no es el rotulo «MODOS DE JUEGO», que se fue el 16/10: es el del primer nombre de la lista)
  ctx.font = menuFont(12);
  const topeRotulo = yLista - 14 - ctx.measureText(T('modeCampaign')).actualBoundingBoxAscent;
  ctx.textAlign = 'center';
  ctx.fillStyle = P.acento; ctx.font = titleFont(MODE_TITULO_PX);   // mismo logotipo que la portada
  if (logoListo()) {
    // EL LOGO, mas chico que en la portada, en el medio del hueco de arriba (mismo aire arriba y abajo)
    // 160 y no 130 (el autor, 12/10: "mas grande"): lo que entra en el hueco con aire arriba y abajo
    const anchoL = 160, altoL = anchoL * LOGO_K;
    logoHacia(NW / 2, Math.max(4, (topeRotulo - altoL) / 2) + altoL, anchoL);
  } else {
    const mt = ctx.measureText(T('title')), altoLogo = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent;
    const aire = Math.max(0, (topeRotulo - altoLogo) / 2);
    ctx.fillText(T('title'), NW / 2, aire + mt.actualBoundingBoxAscent);
  }

  // opciones CHICAS, pegadas a la IZQUIERDA y centradas verticalmente. La ultima es SALIR.
  // el orden tiene que coincidir con MODES en game.js: la fila que se toca sale de ese indice
  // La lista es una DECISION, no un catalogo: historia o partida suelta. Los cuatro modos sin
  // guion (ciclo, patria, minutos sagrados, pasadas mortales) viven adentro de JUEGO RAPIDO.
  // ⚠️ ESTA LISTA Y `MODES` EN game.js SON LA MISMA LISTA EN DOS LADOS. Si divergen no explota
  // nada: el cursor se para en una fila y se dibuja otra — que es exactamente lo que paso al
  // agregar PRUEBAS (el cursor decia 'pruebas' y la pantalla resaltaba OPCIONES).
  const opts = [
    { name: T('modeTutorial'), desc: T('modeTutorialDesc') },   // arriba de todo (17/11, PLAN_TUTORIAL.md)
    { name: T('modeCampaign'), desc: T('modeCampaignDesc') },
    { name: T('modeQuick'), desc: T('modeQuickDesc') },
    ...(DEV ? [{ name: T('modeDev'), desc: T('modeDevDesc') }] : []),   // solo en dev (core/dev.js)
    { name: T('modeAlbum'), desc: T('modeAlbumDesc'), badge: w.albumNuevos || 0 },   // EL ALBUM DE MALVINAS (22/11): las NUEVAS, en un circulo rojo
    { name: T('modeStats'), desc: T('modeStatsDesc') },   // LAS ESTADISTICAS DEL JUGADOR (21/12, systems/estadisticas.js)
    { name: T('modeGracias'), desc: T('modeGraciasDesc') },   // AGRADECIMIENTOS (13/12, el autor)
    { name: T('modeOptions'), desc: T('modeOptionsDesc') },
    { name: T('modeQuit'), desc: T('modeQuitDesc'), quit: true },
  ];
  const { y0, rh } = MODE_ROWS, x = 40;   // x deja lugar a la estrella de lo elegido

  // (el rotulo «MODOS DE JUEGO» y su raya se fueron el 16/10: las filas se explican solas)

  // LAS FILAS COMPACTAS, como en los submenus (16/10): el nombre solo, y la marcada se despliega y escribe
  // su descripcion a maquina. Las alturas se acumulan, y cada rango vertical se anota en MODE_HIT para que
  // el toque/clic (game.js `modeSelect`) caiga en la fila que se ve y no en una grilla fija.
  const clave = 'modo:' + w.modeSel, ahora = performance.now();
  if (clave !== selClave) { selClave = clave; selT0 = ahora; }
  const sDesde = (ahora - selT0) / 1000;
  const abre = Math.min(1, sDesde / DESPLIEGA_T), abreE = 1 - (1 - abre) * (1 - abre);
  const RH_C = Math.round(rh * 0.62);
  MODE_HIT.length = 0;
  let y = y0;
  for (let i = 0; i < opts.length; i++) {
    const on = i === w.modeSel;
    const hFila = on ? RH_C + (rh - RH_C + AIRE_INS) * abreE : RH_C;
    MODE_HIT.push({ a: y - 9, b: y - 9 + hFila });
    const col = opts[i].quit ? (on ? '#ff9d84' : '#e0a08c') : (on ? P.acento : P.ink);
    // LO ELEGIDO LLEVA LA INSIGNIA, directo sobre la foto (22/12, el autor: "No hay que tapar el fondo con elementos completamente
    // innecesarios y más si hay arte detrás"): sin la tira de papel, que queda para HISTORIA. La linea crece con el despliegue
    if (on) {
      ctx.font = menuFont(NOMBRE_PX); const wn = ctx.measureText(enMayus(opts[i].name)).width;
      ctx.font = menuFont(DESC_FOTO_PX); const wd = ctx.measureText(opts[i].desc).width;
      insignia(x, y, wn + (Math.max(wn, wd) - wn) * abreE, col);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = col; ctx.font = menuFont(NOMBRE_PX);   // SpecialGothic (la misma con la que se midio)
    ctx.fillText(enMayus(opts[i].name), x, y);
    // LA NOTIFICACION (22/11, el autor: "solo ALBUM y una notificacion roja: circulo rojo arriba a la derecha y un numero
    // blanco adentro con un poco de aire"): pegada a la esquina de arriba del nombre
    if (opts[i].badge > 0) {
      const mn = ctx.measureText(enMayus(opts[i].name)), num = String(Math.min(99, opts[i].badge));
      // (21/12, el autor via DEMO: "mas chico el indicador de notificacion" / "y alineado con estampitas"): 2/3 del tamaño, centrado
      // en el alto de las mayusculas del nombre y con un poco de aire despues de la palabra
      ctx.font = menuFont(5.5); const tw = ctx.measureText(num).width;
      const r = Math.max(3.4, tw / 2 + 1.7), bx = x + mn.width + r + 2.5, by = y - mn.actualBoundingBoxAscent / 2;
      ctx.fillStyle = '#e8321e'; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(num, bx, by + 0.5);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = menuFont(NOMBRE_PX);
    }
    if (on && abre > 0.6) {                    // la descripcion, a maquina
      ctx.font = menuFont(DESC_FOTO_PX); ctx.fillStyle = col;
      const n = Math.max(0, Math.floor((sDesde - DESPLIEGA_T * 0.6) * TIPEO_CPS)), txt = opts[i].desc.slice(0, n);
      ctx.fillText(txt, x, y + DESC_INS);
      if (n < opts[i].desc.length && Math.sin(ahora / 70) > -0.3) px(x + ctx.measureText(txt).width + 1, y + DESC_INS - 5, 2.5, 5, P.acento);
    }
    ctx.globalAlpha = 1;
    y += hFila;
  }

  // LA VERSION (25/11, el autor: "una version abajo a la derecha en el menu principal para ir marcando versionado
  // y documentando", "chiquito"): la del package.json, apagada en la esquina. Que trae cada una: CHANGELOG.md.
  ctx.textAlign = 'right'; ctx.font = menuFont(7); ctx.fillStyle = P.body; ctx.globalAlpha = 0.45;
  ctx.fillText('v' + VERSION, NW - 6, NH - 5);
  ctx.globalAlpha = 1; ctx.textAlign = 'left';

  // sin pie: el "flechas / ENTER" y el cambio de idioma salieron de aca. Lo primero porque la
  // lista ya se explica sola (hay un cursor > sobre la fila); lo segundo porque el idioma es
  // ahora una fila mas del menu (OPCIONES).
}

// OPCIONES — LA pantalla de configuración del juego. Absorbió al menú [M], que se abría solo
// desde la selección de avión y por lo tanto dejaba a la campaña sin acceso a nada.
//
// Las filas (qué son, qué valor muestran, qué hace cambiarlas) viven en OPT_ROWS, en game.js; acá
// solo se dibuja lo que llega en `w.rows`: entradas `{ head }` para los encabezados de sección y
// `{ label, value, preview }` para las filas, con `w.sel` marcando la activa.
//
// FORMATO COMPACTO, de una línea por fila (nombre a la izquierda, `< valor >` a la derecha), y no
// el de dos renglones que tenía antes: con cuatro filas entraba, con veinticuatro no. Es el mismo
// formato que usaba [M], que ya había resuelto este problema.
// view = 9 y no 10: con diez, la ultima fila caia sobre la linea de teclas del pie.
const OPT_GEO = { y0: 112, rh: 15, view: 9 };

/** Primera entrada visible para que `sel` quede dentro de la ventana. La ventana solo se mueve
 *  cuando el cursor la toca — así la lista no se desliza bajo el dedo en cada tecla. */
export function optScroll(sel, n, view) {
  if (n <= view) return 0;
  return Math.max(0, Math.min(n - view, sel - Math.floor(view / 2)));
}

// (8/12, el autor: "OPCIONES esta tirada asi nomas") LA FILA MARCADA SE DESPLIEGA: debajo, en DOS renglones como mucho, que
// es la opcion — escrita a maquina, como el menu principal. Las filas de abajo se corren. Y el valor se TOMA antes de
// cambiarlo (`w.edit`): en la fila, el valor se ve quieto; tomado, va en una caja con ◄ ► y la fila se apaga un poco.
// Los volumenes (`bar`) son una barra de segmentos. OPT_HIT anota donde quedo cada fila (y su barra y sus flechas) para
// el mouse — lo lee game.js (optPuntero), igual que MODE_HIT en el menu principal.
export const OPT_HIT = [];
const OPT_DESC = { lh: 9, max: 2, abre: 0.14, cps: 70 };
const OPT_DESC_FONT = () => menuFont(DESC_FOTO_PX);   // (22/12) sobre la foto, la de los menus; la maquina queda para el papel
const OPT_BAR = { seg: 10, w: 5, gap: 1 };   // 10 segmentos de 5 px: el volumen de 0 a 10
let optVista = { top: 0, sel: -1, selT: 0, n: -1 };

/** Los renglones de la descripcion, cortados al ancho (como mucho OPT_DESC.max; el ultimo con … si no entra). */
function optDescLineas(txt, maxW) {
  if (!txt) return [];
  ctx.font = OPT_DESC_FONT();
  const out = []; let cur = '';
  for (const p of txt.split(/\s+/)) {
    const t = cur ? cur + ' ' + p : p;
    if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { out.push(cur); cur = p; }
  }
  if (cur) out.push(cur);
  if (out.length > OPT_DESC.max) { out.length = OPT_DESC.max; out[out.length - 1] += ' …'; }
  return out;
}

// (8/12, el autor: "las opciones dev ponelas en color AZUL o VERDE en vez de amarillo para distinguirlas"): solo se ven en DEV
const OPT_DEV = '#5fb4ff', OPT_DEV_APAGADO = '#6f9fd8';
// LA PLACA DEL TEMA (9/12, el autor: "en el menu de opciones habilitar un boton para poder cambiar el soundtrack de forma
// facil arriba a la derecha mostrar el tema reproduciendo y cambiar a otro"): ♪ y el nombre del tema, sobre la linea del
// titulo, con ◄ ► dibujadas como las de las filas. OPT_TEMA_HIT anota las flechas para el mouse (game.js optPuntero).
export const OPT_TEMA_HIT = { a: 0, b: 0, izq: null, der: null, modo: null };
function drawTemaPlaca(tema, xd, y) {
  OPT_TEMA_HIT.izq = OPT_TEMA_HIT.der = OPT_TEMA_HIT.modo = null;
  if (!tema) return;
  const FA = 4, FG = 5, hh = 3.5, cy = y - 3.5;
  OPT_TEMA_HIT.a = y - 12; OPT_TEMA_HIT.b = y + 5;
  ctx.font = letraPestania(); ctx.textAlign = 'right';
  const txt = tema.nombre ? '\u266A  ' + nombreMenu(tema.nombre) : '', wt = txt ? ctx.measureText(txt).width : 0;
  const xr = tema.cambia ? xd - FA - FG : xd;   // borde derecho del texto
  ctx.fillStyle = P.acento; ctx.globalAlpha = 0.9;
  if (txt) ctx.fillText(txt, xr, y);
  ctx.globalAlpha = 1;
  const xa = xr - wt - FG;                        // punta derecha de la flecha izquierda
  // EL LADO DE LA MUSICA (MIXTO · SOLO INSTRUMENTAL · SOLO VOCAL · SIN MUSICA): un boton en caja, a la izquierda; un click pasa al siguiente
  if (tema.modo) {
    ctx.font = letraNota();
    const wm = ctx.measureText(tema.modo).width, xm1 = (tema.cambia ? xa - FA : txt ? xr - wt : xd) - 10, xm0 = xm1 - wm - 8;
    ctx.strokeStyle = tema.apagada ? P.dim : P.acento; ctx.globalAlpha = 0.6;
    ctx.strokeRect(xm0 + 0.5, y - 10.5, xm1 - xm0 - 1, 12); ctx.globalAlpha = 1;
    ctx.fillStyle = tema.apagada ? P.dim : P.ink; ctx.textAlign = 'right';
    ctx.fillText(tema.modo, xm1 - 4, y - 1.5);
    OPT_TEMA_HIT.modo = [xm0 - 2, xm1 + 2];
  }
  if (!tema.cambia) return;
  // (13/12, el autor) la musica fija (campaña, libro de vuelo, la etapa del tutorial): ◄ ► en gris y sin efecto
  ctx.fillStyle = tema.bloqueada ? P.dim : P.ink; ctx.globalAlpha = tema.bloqueada ? 0.4 : 1;
  ctx.beginPath(); ctx.moveTo(xa - FA, cy); ctx.lineTo(xa, cy - hh); ctx.lineTo(xa, cy + hh); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(xd, cy); ctx.lineTo(xd - FA, cy - hh); ctx.lineTo(xd - FA, cy + hh); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  if (tema.bloqueada) return;
  OPT_TEMA_HIT.izq = [xa - FA - 8, xa + 3];
  OPT_TEMA_HIT.der = [xd - FA - 3, xd + 8];
}

/** EL FONDO DE UNA PANTALLA QUE SE LEE DE LADO A LADO (22/12): el velo de las listas y otro parejo encima, para los valores de la derecha. */
function veloAncho(extra = 0.18) {
  veloLista();
  ctx.fillStyle = `rgba(10, 13, 15, ${extra})`; ctx.fillRect(0, 0, NW, NH);
}
/** EN LA PAUSA: lo de abajo mas cerrado, que la ayuda no se mezcle con los relojes del tablero. */
function veloTablero() {
  const g = ctx.createLinearGradient(0, 200, 0, 226);
  g.addColorStop(0, 'rgba(7, 10, 13, 0)'); g.addColorStop(1, 'rgba(7, 10, 13, 0.72)');
  ctx.fillStyle = g; ctx.fillRect(0, 200, NW, NH - 200);
}
/** EL TITULO DE UN MENU SOBRE LA FOTO: la letra del logo, en amarillo; se achica si no entra en `max`. */
function tituloFoto(clave, y, max = 290) {
  const tit = enMayus(T(clave));
  tituloLogo(tit, 40, y, Math.min(HOJA_TIT, HOJA_TIT * max / anchoTitulo(tit, HOJA_TIT)), P.acento);
}
export function drawOptions(w) {
  // SOBRE LA FOTO, como los demas menus (22/12): el titulo del logo y la insignia en la fila marcada, sin tira de papel. En la pausa, sobre el vuelo
  if (w.enJuego) { ctx.fillStyle = '#070a0dc8'; ctx.fillRect(0, 0, NW, NH); veloTablero(); } else veloAncho();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.acento; ctx.font = titleFont(26);
  if (!w.enJuego) tituloSub();   // (21/12) en la pausa, sin logo: arriba a la derecha esta el puntaje del tablero
  const x = 40;
  tituloFoto('optTitle', 88, 150);
  drawTemaPlaca(w.tema, NW - 46, 86);

  const { y0, rh, view } = OPT_GEO, n = w.rows.length, sel = w.sel;
  const xv = NW - 46;   // borde derecho de los valores
  const xk = xv - 138;  // columna del TECLADO en la sección CONTROLES (la de JOYSTICK va en xv)
  const ahora = performance.now() / 1000;
  const fija = r => !!(r && (r.head || r.cols || r.note));

  // cuando cambia la fila marcada, la descripcion se vuelve a abrir y a escribir
  if (optVista.n !== n) optVista = { top: 0, sel: -1, selT: 0, n };
  if (optVista.sel !== sel) { optVista.sel = sel; optVista.selT = ahora; }
  const desde = ahora - optVista.selT;
  const rs = w.rows[sel];
  const lineas = rs ? optDescLineas(rs.desc, xv - x - 6) : [];
  const descH = lineas.length ? lineas.length * OPT_DESC.lh + 3 : 0;
  const abre = Math.min(1, desde / OPT_DESC.abre), abreE = 1 - (1 - abre) * (1 - abre);
  const AIRE = descH ? AIRE_INS : 0;   // (22/12) lo que la fila abierta deja de mas antes de la siguiente, como en los otros menus
  const alto = i => rh + (i === sel ? (descH + AIRE) * abreE : 0);
  const altoLleno = i => rh + (i === sel ? descH + AIRE : 0);

  // LA VENTANA: se mueve solo cuando la fila marcada (con su descripcion abierta) se sale. Subiendo, se arrastra el
  // encabezado de arriba: una fila suelta sin su titulo no dice a que seccion pertenece.
  const AV = view * rh;
  let top = Math.min(optVista.top, Math.max(0, n - 1));
  if (sel < top) { top = sel; while (top > 0 && fija(w.rows[top - 1])) top--; }
  const suma = (a, b) => { let h = 0; for (let k = a; k <= b; k++) h += altoLleno(k); return h; };
  // (con el MOUSE la ventana queda quieta: si se corriera, la fila marcada se iria de abajo del puntero)
  if (!w.quieta) while (top < sel && suma(top, sel) > AV) top++;
  else while (top < sel && suma(top, sel) - descH > AV) top++;
  while (top > 0 && suma(top - 1, n - 1) <= AV) top--;   // sin hueco abajo si se puede llenar con lo de arriba
  optVista.top = top;

  OPT_HIT.length = 0;
  let y = y0, ult = top - 1;
  for (let i = top; i < n; i++) {
    const r = w.rows[i];
    if (y - 9 + rh > y0 - 9 + AV + 1) break;
    ult = i;
    const h = alto(i);
    if (r.head) {
      // ENCABEZADO: más chico y en la fuente de rótulo, con una línea al costado que lo separa
      // del bloque anterior sin gastar una fila entera en un espacio en blanco.
      ctx.textAlign = 'left'; ctx.fillStyle = (r.dev ? OPT_DEV : P.acento); ctx.globalAlpha = 0.85;
      ctx.font = labelFont(9);
      ctx.fillText(enMayus(r.head), x, y);
      const wh = ctx.measureText(enMayus(r.head)).width;
      ctx.globalAlpha = 0.25; ctx.strokeStyle = (r.dev ? OPT_DEV : P.acento);
      ctx.beginPath(); ctx.moveTo(x + wh + 8, y - 3.5); ctx.lineTo(xv, y - 3.5); ctx.stroke();
      ctx.globalAlpha = 1;
      y += h; continue;
    }
    // ROTULOS DE COLUMNA de la sección CONTROLES, alineados con los valores de abajo
    if (r.cols) {
      ctx.fillStyle = P.dim; ctx.globalAlpha = 0.7; ctx.font = labelFont(7);
      ctx.textAlign = 'right';
      ctx.fillText(r.cols[0], xk, y); ctx.fillText(r.cols[1], xv, y);
      ctx.globalAlpha = 1;
      y += h; continue;
    }
    // NOTA: una aclaración, no una fila — sangrada, apagada y sin resalte; el cursor no se detiene acá.
    if (r.note) {
      ctx.textAlign = 'left'; ctx.fillStyle = P.dim; ctx.globalAlpha = 0.75; ctx.font = letraNota();
      ctx.fillText('· ' + r.note, x + 6, y);
      ctx.globalAlpha = 1;
      y += h; continue;
    }
    // FILA DE CONTROL: solo lectura, tres columnas (acción · teclado · joystick).
    if (r.ctrl) {
      const on = i === sel;
      if (on) {
        ctx.fillStyle = P.acento; ctx.globalAlpha = 0.10;
        ctx.fillRect(x - 9, y - 9, xv - x + 15, 14); ctx.globalAlpha = 1;
        ctx.fillStyle = P.acento; ctx.globalAlpha = 0.4;
        ctx.fillRect(x - 9, y - 9, 2, 14); ctx.globalAlpha = 1;
      }
      ctx.textAlign = 'left'; ctx.fillStyle = on ? P.foam : P.body; ctx.font = letraNombre();
      ctx.fillText(enMayus(r.ctrl), x, y);
      ctx.textAlign = 'right'; ctx.fillStyle = on ? P.ink : P.dim; ctx.font = letraPestania();
      ctx.fillText(r.kb, xk, y);
      ctx.fillStyle = r.pad === '—' ? '#4a565c' : (on ? UI.tinta : P.dim);
      ctx.fillText(r.pad, xv, y);
      y += h; continue;
    }

    const on = i === sel, ed = on && w.edit;
    const AC = r.dev ? OPT_DEV : P.acento;   // (8/12) las opciones de DEV van en azul, para distinguirlas
    const hit = { i, a: y - 9, b: y - 9 + h, x0: x - 9, x1: xv + 8, bar: null, izq: null, der: null };
    if (on) insignia(x, y, xv - x, AC);   // (22/12) la linea va del nombre al valor: dice de quien es
    ctx.globalAlpha = r.off ? 0.4 : 1;
    ctx.textAlign = 'left'; ctx.fillStyle = on ? AC : (r.dev ? OPT_DEV_APAGADO : P.ink); ctx.font = letraNombre();
    ctx.fillText(enMayus(r.label), x, y); const wl = ctx.measureText(enMayus(r.label)).width;

    // EL VALOR, a la derecha. Tomado: en una caja, con ◄ ► a los costados (son la accion disponible)
    ctx.font = letraNombre();
    // (8/12, el autor: "la flecha de la derecha es mas grande y queda afuera del rectangulo"): las flechas se DIBUJAN
    // (dos triangulos iguales) en vez de escribirse — los glifos ◄ ► salian de fuentes distintas y de distinto tamaño
    const FA = 4, FG = 4;            // ancho de la flecha y aire entre flecha y valor
    const fl = FA + FG, fr = FA + FG;
    let wv;   // ancho del valor sin flechas
    const barW = OPT_BAR.seg * (OPT_BAR.w + OPT_BAR.gap) - OPT_BAR.gap;
    const pct = r.bar ? r.value : null;
    if (r.bar) { wv = barW + 5 + ctx.measureText('100%').width; }
    else wv = ctx.measureText(r.value + (r.open ? '  ›' : '')).width;
    const xr = ed ? xv - fr : xv, xl = xr - wv;    // donde va el valor (sin flechas)
    hit.izq = [xv - fr - wv - fl - 4, xv - fr - wv + 2];
    hit.der = [xv - fr - 2, xv + 8];
    if (ed) {
      const bx = xl - fl - 4, bw = xv + 4 - bx;   // la caja: 4 px de aire a cada lado, simetrica
      ctx.fillStyle = AC; ctx.globalAlpha = 0.2;
      ctx.fillRect(bx, y - 9, bw, 12); ctx.globalAlpha = 1;
      ctx.strokeStyle = AC; ctx.globalAlpha = 0.7;
      ctx.strokeRect(bx + 0.5, y - 8.5, bw - 1, 11); ctx.globalAlpha = 1;
      const cy = y - 3, hh = 2.8, xa = xl - FG, xb = xv - FA;
      ctx.fillStyle = AC;
      ctx.beginPath(); ctx.moveTo(xa - FA, cy); ctx.lineTo(xa, cy - hh); ctx.lineTo(xa, cy + hh); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(xb + FA, cy); ctx.lineTo(xb, cy - hh); ctx.lineTo(xb, cy + hh); ctx.closePath(); ctx.fill();
    }
    if (r.bar) {
      // LA BARRA: segmentos llenos hasta el valor; tomada, en el acento
      const b0 = xl;
      for (let k = 0; k < OPT_BAR.seg; k++) {
        const lleno = k < Math.round(r.bar.v / r.bar.n * OPT_BAR.seg);
        const cx = b0 + k * (OPT_BAR.w + OPT_BAR.gap);
        ctx.fillStyle = lleno ? (on ? AC : P.dim) : '#2e3c45';
        ctx.globalAlpha = lleno ? 1 : 0.9;
        ctx.fillRect(cx, y - 6, OPT_BAR.w, 6);
      }
      ctx.globalAlpha = r.off ? 0.4 : 1;
      hit.bar = { x0: b0, x1: b0 + barW };
      ctx.textAlign = 'right'; ctx.fillStyle = on ? AC : P.dim; ctx.font = letraNombre();
      ctx.fillText(pct, xr, y);
    } else {
      ctx.textAlign = 'right'; ctx.fillStyle = on ? AC : P.dim; ctx.font = letraNombre();
      ctx.fillText(r.value + (r.open ? '  ›' : ''), xr, y);
    }
    // SIN GUARDAR / EN USO (24/12): al lado del nombre, si entra
    if (r.marca) { ctx.textAlign = 'left'; ctx.font = labelFont(7); ctx.fillStyle = AC; const t = enMayus(r.marca); if (x + wl + 8 + ctx.measureText(t).width < xl - (ed ? fl + 8 : 0) - (r.preview ? 26 : 8)) ctx.fillText(t, x + wl + 8, y); }
    // VISTA PREVIA: la mira se elige VIÉNDOLA, no leyendo un número
    if (r.preview === 'mira') drawMira(r.raw, xl - (ed ? fl : 0) - 12, y - 3.5, 13, on ? 1 : 0.55);
    ctx.globalAlpha = 1;

    // LA DESCRIPCION, debajo de la fila marcada, escribiendose
    if (on && lineas.length && abre > 0.5) {
      ctx.textAlign = 'left'; ctx.font = OPT_DESC_FONT(); ctx.fillStyle = AC;
      let quedan = Math.max(0, Math.floor((desde - OPT_DESC.abre * 0.5) * OPT_DESC.cps));
      for (let k = 0; k < lineas.length; k++) {
        const yy = y + DESC_INS + k * OPT_DESC.lh;
        const t = lineas[k].slice(0, quedan); quedan -= t.length;
        ctx.fillText(t, x, yy);
        if (quedan <= 0 && t.length < lineas[k].length) {
          if (Math.sin(ahora * 14) > -0.3) px(x + ctx.measureText(t).width + 1, yy - 5, 2.5, 5, AC); // (21/12, el autor: "el indicador de tipeo tecla del color de cada texto")
          break;
        }
      }
      ctx.globalAlpha = 1;
    }
    OPT_HIT.push(hit);
    y += h;
  }

  // BARRA DE SCROLL: solo si hay más entradas de las que entran.
  const vis = ult - top + 1;
  if (vis < n) {
    const bx = NW - 30, by = y0 - 10, bh = AV;
    px(bx, by, 2, bh, '#2e3c45');
    const th = Math.max(8, Math.round(bh * vis / n));
    px(bx, by + Math.round((bh - th) * (top / Math.max(1, n - vis))), 2, th, P.acento);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#b4c0c5'; ctx.font = labelFont(6);    // mitad de cuerpo: es ayuda, no contenido
  ctx.fillText(w.keys || T('optKeys'), NW / 2, NH - 14);
}


// ---------- MEJORAS DEL PICHON (sub-pantalla de OPCIONES) ----------
// TODO lo que toca al AVION en un solo lugar: las piruetas que inventó el Pichón y el puesto de
// piloto (mira, ejes, esquema de control). Antes estaba repartido entre una fila suelta de
// OPCIONES y ningún lado.
//
// POR QUE UNA PANTALLA APARTE y no una sección más de OPCIONES: las filas de allá miden 15 px y
// una línea, y de una pirueta hay que saber DOS cosas a la vez — qué hace y cómo se teclea. Eso no
// entra en un renglón. La tarjeta de la derecha es la pantalla entera: la lista es solo el índice.
//
// DOS BLOQUES porque son dos cosas distintas. Arriba lo que el Pichón le hizo al avión (y por eso
// lleva su voz); abajo las preferencias de la persona que lo vuela. El Pichón no inventó el mouse.
//
// La lista de arriba son LAS DOCE, siempre: esta pantalla es la referencia (qué hace cada una y
// cómo se teclea) y el interruptor. Lo que el Pichón te dio HASTA AHORA se cuenta en EL BANCO,
// entre misión y misión — acá no hay nada que elegir.
const MEJ_GEO = { y0: 112, rh: 14, view: 10 };
const MEJ_CARD = { x: 250, w: 200, y: 100, h: 142 };

export function drawMejoras(w) {
  veloAncho();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.acento; ctx.font = titleFont(26);
  tituloSub();

  const x = 40, xv = MEJ_CARD.x - 16;    // borde derecho de los valores de la lista
  tituloFoto('mejTitle', 88);

  const { y0, rh, view } = MEJ_GEO, n = w.rows.length;
  const top = optScroll(w.sel, n, view);
  const vis = Math.min(view, n - top);

  for (let v = 0; v < vis; v++) {
    const i = top + v, r = w.rows[i], y = y0 + v * rh;
    if (r.head) {
      ctx.textAlign = 'left'; ctx.fillStyle = P.acento; ctx.globalAlpha = 0.85;
      ctx.font = labelFont(9);
      ctx.fillText(enMayus(r.head), x, y);
      const wh = ctx.measureText(enMayus(r.head)).width;
      ctx.globalAlpha = 0.25; ctx.strokeStyle = P.acento;
      ctx.beginPath(); ctx.moveTo(x + wh + 8, y - 3.5); ctx.lineTo(xv, y - 3.5); ctx.stroke();
      ctx.globalAlpha = 1;
      continue;
    }
    const on = i === w.sel;
    if (on) insignia(x, y, xv - x, P.acento);
    ctx.textAlign = 'left'; ctx.fillStyle = on ? P.acento : P.ink; ctx.font = letraNombre();
    ctx.fillText(enMayus(r.label), x, y);
    // EL SWITCH. Las de prender/apagar se pintan por color —encendido en el acento del juego,
    // apagado en gris— porque el estado tiene que leerse SIN leer la palabra: con doce filas, lo
    // que se busca de un vistazo es cuál está en gris. Las de escala (RETICULO, HORIZONTE) usan
    // el `< valor >` de siempre; no son un interruptor y no pueden fingir serlo.
    ctx.textAlign = 'right'; ctx.font = letraNombre();
    ctx.fillStyle = r.sw ? (r.swOn ? (on ? P.acento : P.foam) : (on ? '#aab4b9' : '#7c878c')) : (on ? P.acento : P.dim);
    ctx.fillText(on ? '< ' + r.value + ' >' : r.value, xv, y);
    if (r.preview === 'mira') {
      const wv = ctx.measureText(on ? '< ' + r.value + ' >' : r.value).width;
      drawMira(r.raw, xv - wv - 12, y - 3.5, 13, on ? 1 : 0.55);
    }
  }

  if (n > view) {
    const bx = MEJ_CARD.x - 8, by = y0 - 10, bh = view * rh;
    px(bx, by, 2, bh, '#2e3c45');
    const th = Math.max(8, Math.round(bh * view / n));
    px(bx, by + Math.round((bh - th) * (top / (n - view))), 2, th, P.acento);
  }

  drawMejCard(w.rows[w.sel]);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7d8f95'; ctx.font = labelFont(6);
  dibujaPie('mejKeys', NW / 2, NH - 14, 9);
}

/** La tarjeta de la derecha: qué hace la fila marcada y cómo se ejecuta. Todo lo que no entra en
 *  el renglón de la izquierda vive acá — incluida la voz del Pichón, que es la razón por la que
 *  esta pantalla no es una lista de casillas. */
function drawMejCard(r) {
  const { x, w: cw, y, h } = MEJ_CARD;
  if (!r || !r.card) return;
  const card = txCarta(r.card); card.name = nombreMenu(card.name);

  const px0 = x + 12, maxW = cw - 24;
  ctx.textAlign = 'left';
  ctx.fillStyle = P.acento; ctx.font = menuFont(12);
  ctx.fillText(card.name, px0, y + 20);
  ctx.strokeStyle = P.acento; ctx.globalAlpha = 0.25;
  ctx.beginPath(); ctx.moveTo(px0, y + 26.5); ctx.lineTo(x + cw - 12, y + 26.5); ctx.stroke();
  ctx.globalAlpha = 1;

  let yy = y + 40;
  ctx.fillStyle = P.dim; ctx.globalAlpha = 0.7; ctx.font = labelFont(7);
  ctx.fillText(T('mejWhat'), px0, yy); ctx.globalAlpha = 1;
  ctx.fillStyle = P.body; ctx.font = descFont(10);
  yy = wrapText(descPlano(card.desc, txDato), px0, yy + 12, maxW, 11) + 5;

  ctx.fillStyle = P.dim; ctx.globalAlpha = 0.7; ctx.font = labelFont(7);
  ctx.fillText(T('mejHowto'), px0, yy); ctx.globalAlpha = 1;
  ctx.fillStyle = P.foam; ctx.font = descFont(10);
  yy = wrapText(card.seq, px0, yy + 12, maxW, 11) + 4;

  // LA VOZ. Va al pie y apagada porque no es información de la opción: es de quién salió. Solo la
  // tienen las piruetas — el puesto de piloto no lo inventó nadie.
  if (card.quote) {
    ctx.fillStyle = P.dim; ctx.globalAlpha = 0.8; ctx.font = descFont(9);
    wrapText('"' + card.quote + '"', px0, Math.max(yy + 6, y + h - 34), maxW, 10);
    ctx.globalAlpha = 1;
  }
}


// ---------- MENU DE HISTORIA (submenu del modo campaña) ----------
// Mismo lenguaje que el selector de modos: coordenadas NATIVAS, filas a la izquierda con nombre
// grande + descripcion, resalte ajustado al contenido. Los nombres de campaña son PROPIOS
// (data/campaigns.js) y no se traducen.
export const CAMP_ROWS = { y0: 96, rh: 25, headH: 15 };   // 37: aire entre resaltes (13/10)

// texto de cada fila segun su id (los nombres de campaña son PROPIOS y no se traducen)
function campText(r) {
  if (r.back) return { name: T('menuBack'), desc: T(r.sub ? 'campAtrasDesc' : 'menuBackDesc') };
  // UNA ETAPA DEL TUTORIAL (data/tutorial.js): ETAPA n · nombre; la marcada dice que se aprende. (Sin tilde de HECHA
  // desde el 18/11; vuelve el 2/12, en verde.) La que todavia no se abrio dice que hay que terminar la anterior.
  if (r.id === 'tut') {
    const m = TUTORIAL_ETAPAS[r.k];
    // (2/12, el autor: "marcar con un check cada tutorial finalizado… check verde y titulo verde"): `hecha`
    // (21/12, el autor via DEMO: "saca etapa y pone 1"): solo el numero
    return { name: m.etapa + '  ·  ' + nombreMenu(tx(m.name)), hecha: !!r.hecha,
      desc: r.disabled ? T('tutCerrada') : (getLang() === 'en' ? m.desc.en : m.desc.es), compacta: true };
  }
  // LAS DOS PUERTAS de HISTORIA (16/10): cada una dice que hay adentro
  if (r.id === 'secCampanas') return { name: T('campSecCampanas'), desc: T('campCampanasDesc') };
  if (r.id === 'secLibro') return { name: T('campSecLibro'), desc: T('campLibroDesc') };
  if (r.id === 'continue') return { name: T('campContinue'), desc: T('campContinueDesc') };
  if (r.id === 'c1') return { name: nombreMenu(tx(CAMPAIGNS[0].name)), desc: r.disabled ? T('campBloqueada') : T('campC1Desc') };
  // UNA SALIDA DEL LIBRO DE VUELO (16/10, el autor: "solo nombre"): la fila es el NOMBRE, y la marcada
  // se DESPLIEGA hacia abajo y escribe, a maquina, los tres datos por los que se la reconoce — el dia, la
  // hora (y de que) y el avion (`compacta`, ver drawRowMenu). La escuadrilla y el texto largo ya no van
  // aca: son del detalle de la mision, al entrar.
  // UN DIA DEL LIBRO CON VARIAS SALIDAS (26/11, el agrupador por dia): la fecha, y cuantas pasaron ese dia
  // (1/12, el autor: "el texto proximamente podemos quitarlo y ya se asume con la agrupacion y el titulo"): las que no se
  // juegan van debajo del encabezado PROXIMAMENTE, en gris, sin la marca ni EN DESARROLLO al lado
  if (r.id === 'dia') return { name: fechaMin(tx(r.fecha)), desc: T('libroSalidasDia', { n: r.n }), compacta: true };
  if (r.id === 'libro') {
    const m = LIBRO_VUELO[r.k], av = PLANES.find(p => p.key === m.aviones[0].plane);
    // LA LINEA DE LA SALIDA (5/12, el autor: "el 30 de mayo despegaron Super Etendard y Skyhawk… 12:30 EL ULTIMO EXOCET"):
    // con `sub`, la hora y una frase de lo que fue la salida; sin `sub`, la hora (y de que) y el avion, como antes
    const linea = m.sub ? m.hora + '  ·  ' + nombreMenu(tx(m.sub)) : m.hora + ' ' + T('libroHora_' + m.horaQue) + '  ·  ' + (av ? nombreMenu(txDato(av.name)) : '');
    // POR MISIONES (29/11, el autor: "volver a los nombres de las misiones con el detalle dentro"): el NOMBRE es el
    // titulo y la fecha baja a la linea chica, con la hora y el avion; el detalle se ve al entrar
    if (r.porMision) return { name: nombreMenu(tx(m.name)),
      desc: fechaMin(tx(m.fecha)) + '  ·  ' + linea, compacta: true };
    // ADENTRO DE SU DIA (`enDia`): el titulo es el NOMBRE (la fecha ya esta arriba)
    if (r.enDia) return { name: nombreMenu(tx(m.name)),
      desc: linea, compacta: true };
    // (la bloqueada, EN DESARROLLO como las que vienen: 23/11)
    // (26/11, el autor: "en vez de los nombres de cosas, pongamos fechas"): la FECHA es el titulo de la fila y el nombre
    // de la salida baja a la linea chica, con la hora y el avion
    // (…"y los nombres adentro": la fila no los dice — se ven al entrar, en el contexto)
    if (r.disabled) return { name: fechaMin(tx(m.fecha)), desc: nombreMenu(tx(m.name)), compacta: true };
    return { name: fechaMin(tx(m.fecha)), desc: linea,
      compacta: true };
  }
  // LAS QUE VIENEN (17/10): el nombre y, pegado a la fecha, EN DESARROLLO
  if (r.id === 'proxima') {
    const m = LIBRO_PROXIMAS[r.k], es = getLang() !== 'en';
    const f = m.fecha ? fechaMin(es ? m.fecha.es : m.fecha.en) : T('libroSinFecha');
    if (r.porMision) return { name: nombreMenu(es ? m.es : m.en), desc: f, compacta: true };
    if (r.enDia) return { name: nombreMenu(es ? m.es : m.en), desc: f, compacta: true };
    return { name: f, desc: nombreMenu(es ? m.es : m.en), compacta: true };
  }
  return { name: nombreMenu(tx(CAMPAIGNS[1].name)), desc: T('campC2Desc') + '  ·  ' + T('campSoon') };
}

// LA FILA ABIERTA (ver drawRowMenu): el texto largo va a cuerpo 10, en un ancho fijo, y su alto sale
// de cuantas lineas ocupa de verdad (medidas con la misma fuente, descFont(MAS_PX)).
const MAS_PX = 10, MAS_LH = 11, MAS_W = NW - 90;
function masLineas(txt) {
  const words = String(txt).split(' '); let line = '', n = 1;
  for (const wd of words) {
    if (ctx.measureText(line + wd).width > MAS_W && line) { n++; line = wd + ' '; } else line += wd + ' ';
  }
  return n;
}
/** Cuanto se estira una fila abierta: el renglon de la escuadrilla y las lineas del texto, con aire. */
function masAlto(mas) {
  const f = ctx.font; ctx.font = descFont(MAS_PX);          // se mide con la fuente con que se dibuja
  const h = 14 + masLineas(mas.texto) * MAS_LH + 2;
  ctx.font = f; return h;
}

/** LISTA DE FILAS de un submenu (HISTORIA, JUEGO RAPIDO). Es UNA sola funcion y no dos copiadas:
 *  los dos submenus son la misma pantalla con otro contenido, y tenerla partida en dos garantizaba
 *  que la proxima vez que se toque el resalte queden distintos. `textOf` traduce fila → textos. */
// EL DESPLIEGUE de la fila compacta (16/10): cuanto tarda en abrirse y a que velocidad se escribe el detalle
const DESPLIEGA_T = 0.22, TIPEO_CPS = 55;
let selClave = '', selT0 = 0;
/** LA HOJA DE UN MENU DE HISTORIA (22/12, el autor, sobre la muestra de la hoja justa: "si vamos con esta"; y "vamos como
 *  'convirtiendo' el juego a la parte historica"): el menu principal es la foto, y al entrar en HISTORIA lo escrito pasa a un papel,
 *  hasta llegar al LIBRO, que es todo papel. Del tamaño de lo que tiene: se mide con la fila MAS ANCHA y con una abierta, asi no
 *  cambia de tamaño al mover el cursor. Devuelve el ancho de lo escrito. */
const HOJA_TIT = 17;
function hojaMenu(w, tit, textOf, { y0, rh, headH }) {
  tit = enMayus(tit);
  const x = 40, tope = NW - x - 34;
  let an = anchoTitulo(tit, HOJA_TIT), al = 0, abierta = 0;
  for (const r of w.rows) {
    if (r.head) { ctx.font = labelFont(9); an = Math.max(an, ctx.measureText(enMayus(T(r.head))).width + 30); al += headH; continue; }
    const t = textOf(r);
    ctx.font = menuFont(NOMBRE_PX); an = Math.max(an, ctx.measureText(t.name).width);
    ponFila(0, true); const l = lineasDe(t.desc, tope); for (const q of l) an = Math.max(an, ctx.measureText(q).width); sacaFila();
    al += Math.round(rh * 0.62); abierta = Math.max(abierta, rh - Math.round(rh * 0.62) + AIRE_INS + (l.length - 1) * 9);
  }
  an = Math.ceil(an);
  hojaPegada(x - 20, y0 - 46, an + 36, 42 + al + abierta, { dobla: false, cintas: [], id: 'menu|' + tit });
  tituloLogo(tit, x, y0 - 20, HOJA_TIT, UI.sello);
  return an;
}
function drawRowMenu(w, titleKey, textOfBase, geo) {
  // TODAS LAS FILAS COMPACTAS (16/10, el autor: "el mismo efecto de los puntos del libro de vuelo en el
  // resto de los menues, y en ATRAS tambien"): el nombre solo, y la marcada se despliega y escribe su
  // descripcion a maquina. La excepcion es la fila con `mas` (un texto largo que se abre entero).
  const textOf = r => { const t = textOfBase(r); if (t && !t.mas && t.desc) t.compacta = true; if (t) t.name = enMayus(t.name); return t; };
  if (!(geo && geo.sinVelo)) veloLista();   // (sinVelo: la pantalla trae su fondo con el suyo)
  ctx.textAlign = 'center';
  ctx.fillStyle = P.acento; ctx.font = titleFont(26);
  tituloSub();

  const { y0, rh, headH } = geo || CAMP_ROWS, x = 40, PAD_X = 9;
  const hoja = geo && geo.hoja ? hojaMenu(w, T(titleKey), textOf, geo) : 0;   // (el ancho de lo escrito, o 0: este menu no va en papel)
  if (!hoja) {
    // SOBRE LA FOTO, como el menu principal (22/12): el titulo del logo en amarillo y la insignia, sin raya ni tira de papel
    const tit = enMayus(T(titleKey));
    tituloLogo(tit, x, y0 - 20, Math.min(HOJA_TIT, HOJA_TIT * 290 / anchoTitulo(tit, HOJA_TIT)), P.acento);
  }
  // la letra de la descripcion: a maquina en el papel, la de los menus sobre la foto
  const ponDesc = i => { if (hoja) ponFila(i, true); else { ctx.font = menuFont(DESC_FOTO_PX); ctx.letterSpacing = '0px'; } };

  // las filas se apilan con ALTURAS DISTINTAS (un encabezado ocupa menos que una entrada), asi
  // que la Y se acumula en vez de calcularse por indice: es lo que deja que CONTINUAR entero
  // desaparezca sin dejar el hueco.
  // VENTANA: con `view` la lista se desliza (el catalogo de PRUEBAS son 27 filas y en 270 px de
  // alto entran siete). Sin `view` se dibuja entera, que es lo que hacen HISTORIA y JUEGO RAPIDO.
  // …y LA FILA ABIERTA (13/10, el autor: "el detalle de la mision deberia empujar las misiones de
  // abajo [...] abajo se pierde, no se relaciona con lo que esta resaltado"): una fila con `mas` se
  // ABRE debajo cuando esta marcada —la escuadrilla y el texto largo, adentro del mismo resalte— y
  // empuja a las de abajo. Por eso la ventana se arma con las ALTURAS de verdad y no por cantidad:
  // arranca donde la marcada entra entera y sigue hasta donde da la pantalla.
  // LA FILA COMPACTA (16/10): solo el nombre; la marcada se despliega en DESPLIEGA_T y escribe su detalle a
  // maquina. El reloj se reinicia cada vez que el cursor cambia de fila (o de pantalla).
  const clave = titleKey + ':' + w.sel + ':' + w.rows.length, ahora = performance.now();
  if (clave !== selClave) { selClave = clave; selT0 = ahora; }
  const sDesde = (ahora - selT0) / 1000;
  const abre = Math.min(1, sDesde / DESPLIEGA_T), abreE = 1 - (1 - abre) * (1 - abre);
  const RH_C = geo && geo.rhC ? geo.rhC : Math.round(rh * 0.62);
  // (19/12) una descripcion que no entra en la pantalla va en renglones: antes se salia por la derecha
  const descLin = r => { ponDesc(0); const l = lineasDe(textOf(r).desc, NW - x - 34); sacaFila(); return l; };
  const alto = i => {
    const r = w.rows[i];
    if (r.head) return headH;
    const t = textOf(r);
    if (t.compacta) return i === w.sel ? RH_C + (rh - RH_C + AIRE_INS + Math.max(0, descLin(r).length - 1) * 9) * abreE : RH_C;
    return rh + (i === w.sel && t.mas ? masAlto(t.mas) : 0);
  };
  const cap = (geo && geo.view) || w.rows.length, TOPE = NH - ((geo && geo.tope) || 14);
  let i0 = cap >= w.rows.length ? 0 : Math.max(0, Math.min(w.rows.length - cap, w.sel - Math.floor(cap / 2)));
  const hasta = (a, b) => { let h = 0; for (let k = a; k <= b; k++) h += alto(k); return h; };
  while (i0 < w.sel && y0 + hasta(i0, w.sel) - rh + 20 > TOPE) i0++;
  let iN = i0, yy = y0;
  while (iN < w.rows.length && iN - i0 < cap) {
    const h = alto(iN);
    if (iN > w.sel && yy + h - (w.rows[iN].head ? 0 : rh) + 16 > TOPE) break;   // (13/12: 20 → 16, la ultima entraba y quedaba hueco)
    yy += h; iN++;
  }

  let y = y0;
  for (let i = i0; i < iN; i++) {
    const r = w.rows[i];
    if (r.head) {   // ENCABEZADO de seccion: mismo lenguaje que OPCIONES (rotulo + linea al lado)
      ctx.textAlign = 'left'; ctx.fillStyle = hoja ? UI.tintaBaja : P.acento; ctx.globalAlpha = hoja ? 1 : 0.85; ctx.font = labelFont(9);
      ctx.fillText(enMayus(T(r.head)), x, y);
      const wh = ctx.measureText(enMayus(T(r.head))).width;
      ctx.globalAlpha = hoja ? 1 : 0.25; ctx.strokeStyle = hoja ? UI.renglon : P.acento;
      ctx.beginPath(); ctx.moveTo(x + wh + 8, y - 3.5); ctx.lineTo(hoja ? x + hoja : NW - 30, y - 3.5); ctx.stroke();
      ctx.globalAlpha = 1;
      y += headH;
      continue;
    }
    const t = textOf(r), on = i === w.sel;
    // deshabilitada: gris SIEMPRE, aun con el cursor encima — el resalte dice "estas aca",
    // el gris dice "no vas a poder entrar" (confirmar da el beep grave).
    // ATRAS usa los colores de SALIR del menu principal: las dos son la puerta de salida de su
    // pantalla, y que se pinten igual es lo que las hace reconocibles sin leerlas.
    // (2/12) la etapa del tutorial terminada: VERDE, marcada o no
    const VERDE_HECHA = '#8fc47c';
    const col = hoja ? (r.disabled ? '#7d7259' : on ? UI.sello : r.back ? '#8a4a38' : UI.tinta)
      : r.disabled ? (on ? '#aab4b9' : '#7c878c') : r.back ? (on ? '#ff9d84' : '#e0a08c') : on ? P.acento : t.hecha ? VERDE_HECHA : P.ink;
    const extra = on && t.mas ? masAlto(t.mas) : 0;
    // la compacta: el resalte mide lo que la fila mide AHORA (crece con el despliegue)
    const hFila = t.compacta ? alto(i) : rh, dy = DESC_INS;
    if (on && hoja) insignia(x, y, hoja, col);
    else if (on) {
      ctx.font = menuFont(NOMBRE_PX); const wn = ctx.measureText(t.name).width;
      ponDesc(i); const wd = Math.max(0, ...(t.compacta ? descLin(r) : [t.desc || '']).map(l => ctx.measureText(l).width)); sacaFila();
      insignia(x, y, extra ? MAS_W : wn + Math.max(0, wd - wn) * (t.compacta ? abreE : 1), col);   // (la linea crece con el despliegue)
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = col; ctx.font = menuFont(NOMBRE_PX);
    ctx.fillText(t.name, x, y);
    // EL CHECK de la etapa terminada (2/12): un tilde verde dibujado al lado del nombre
    if (t.hecha) {
      const cx = x + ctx.measureText(t.name).width + 7, cy = y - 4;
      ctx.strokeStyle = VERDE_HECHA; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 3, cy + 3); ctx.lineTo(cx + 9, cy - 5); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // LA MARCA CHICA al lado del nombre (17/11, el autor: las salidas en gris del libro dicen PROXIMAMENTE)
    if (t.marca) {
      const wn = ctx.measureText(t.name).width;
      ctx.font = labelFont(7); ctx.globalAlpha = 0.85;
      ctx.fillText(t.marca, x + wn + 6, y - 1);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = hoja ? (r.disabled ? '#7d7259' : on ? UI.tinta : P.dim) : on ? col : P.dim; ctx.globalAlpha = !on ? 0.6 : hoja ? 0.9 : 1;
    // LA MISMA fuente de descripcion que el selector de modos (rowFont, hoy filaFont): los
    // submenus se leian con la tipografia de rotulo y quedaban como otra pantalla de otro juego.
    // Se usa para MEDIR arriba y para DIBUJAR aca — si los dos lados no coinciden, el resalte
    // de la fila deja de calzar con el texto.
    ponDesc(i);
    if (!t.compacta) ctx.fillText(t.desc, x, y + (on ? dy : DESC_DY));
    // la compacta escribe su detalle A MAQUINA cuando ya se abrio, y solo si esta marcada
    else if (on && abre > 0.6) {
      let n = Math.max(0, Math.floor((sDesde - DESPLIEGA_T * 0.6) * TIPEO_CPS));
      const dl = descLin(r); ponDesc(i);
      for (let k = 0; k < dl.length; k++) {
        const txt = dl[k].slice(0, n), yl = y + dy + k * 9;
        if (hoja) tinta(txt, x, yl, ctx.fillStyle, i + k); else ctx.fillText(txt, x, yl);
        if (n < dl[k].length) { if (Math.sin(ahora / 70) > -0.3) { ctx.globalAlpha = 0.8; px(x + ctx.measureText(txt).width + 1, yl - 6, 3, 6, hoja ? UI.sello : col); } break; }
        n -= dl[k].length;
      }
    }
    sacaFila();
    ctx.globalAlpha = 1;
    if (extra) {                                 // LA FILA ABIERTA: la escuadrilla y el texto largo
      ctx.font = labelFont(8); ctx.fillStyle = P.dim;
      ctx.fillText(t.mas.sub, x, y + 30);
      ctx.font = descFont(MAS_PX); ctx.fillStyle = P.ink;
      wrapText(t.mas.texto, x, y + 42, MAS_W, MAS_LH);
    }
    y += t.compacta ? hFila : rh + extra;
  }

  // SIGUE: las dos marcas que dicen que la lista no termina donde termina la pantalla. Sin esto
  // una lista con ventana miente — parece completa y hay catorce momentos abajo que no existen.
  // (13/12, el autor: "poné flechita abajo para indicar que hay más abajo"): una flechita en el acento, a la
  // derecha, que se mece despacio — arriba si quedo lista por encima, abajo si sigue por debajo
  const mece = Math.sin(ahora / 260) * 1.2;
  if (i0 > 0) flechaSigue(NW - 34, y0 - 11 - mece, -1);
  if (iN < w.rows.length) flechaSigue(NW - 34, y - 5 + mece, 1);
  ctx.textAlign = 'left';
}

/** La flechita de "hay mas": un triangulo de 7 px de ancho, la punta en (xc, y) mirando a `dir` (1 abajo, -1 arriba). */
function flechaSigue(xc, y, dir) {
  ctx.fillStyle = P.acento; ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.moveTo(xc - 3.5, y - 4 * dir); ctx.lineTo(xc + 3.5, y - 4 * dir); ctx.lineTo(xc, y); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawCampMenu(w) {
  // el rotulo dice en que nivel de HISTORIA estas: la raiz, o adentro de una de sus dos puertas
  const titulo = w.vista === 'campanas' ? 'campSecCampanas' : w.vista === 'tutorial' ? 'modeTutorial' : 'campTitle';
  // EL LIBRO Y SUS DIAS, EN PAPEL (18/12): la lista a la izquierda y el plano a la derecha (render/libro_papel.js)
  if (w.vista === 'libro' || w.vista === 'dia') { drawLibroPapel(w, campText); return; }
  drawRowMenu(w, titulo, campText, w.vista === 'tutorial' ? CAMP_ROWS : { ...CAMP_ROWS, hoja: true });   // (22/12) HISTORIA y CAMPAÑAS, en su hoja
}

// ---------- ELEGI TU AVION (LIBRO DE VUELO) ----------
// Despues del contexto: una fila por avion de los que volaron esa salida —su chapa y su tipo— con la
// carga que llevaba debajo, y a la derecha el avion. No se elige carga aparte: la carga ES la de ese
// dia (data/libro_vuelo.js), y si una salida tuvo dos, son dos filas.
function libroAvText(m) {
  return r => {
    const a = m.aviones[r.i], pl = PLANES.find(p => p.key === a.plane);
    // (con hora propia —dos salidas del mismo avion, el BELGRANO—: el dia y la hora antes de la carga)
    // (23/11, el autor: "el amarillo muestra el avion a seleccionar y el blanco te dice las cantidades"): abajo
    // ya no va la carga sino cuantos vuelan y que llevan lo mismo; lo del avion lo dicen los iconos de la derecha
    const n = a.filaN || a.squad || m.cfg.squad || 1;   // (`filaN`: los que volaron, si no son los que se juegan — r5 SE, 13/12)
    // ELEGI TU ESCUADRILLA (5/12, el autor): con `fila`, la escuadrilla y su avion, y abajo cuantos y que llevan
    if (a.fila) return { name: nombreMenu(tx(a.fila)), desc: (n > 1 ? T('libroCantN', { n }) : T('libroCant1')) + ' · ' + nombreMenu(tx(a.filaSub || a.cargaTxt)) };
    return { name: nombreMenu(a.chapa) + '  ·  ' + (pl ? nombreMenu(txDato(pl.name)) : a.plane),
      desc: (a.hora ? fechaMin(tx(a.fecha || m.fecha).replace(/ (DE )?\d{4}$/, '').replace(' DE ', ' ')) + ' · ' + a.hora + ' · ' : '')   // (la fecha corta: entera no entraba; en ingles, «3 MAY»)
        + (n > 1 ? T('libroCant', { n }) : T('libroCant1')) };
  };
}
const LIBRO_AV_ROWS = { x: 40, an: 194, y0: 100 };
// LA DISTRIBUCION (23/11, el autor: "el titulo ELEGI TU AVION es mas grande que el nombre de la mision, la fecha esta en
// el mismo titulo, el texto de abajo esta super lejos, hay muchos cambios de fuente"): arriba el NOMBRE de la salida,
// grande; debajo la fecha y la hora, chicas, y la escuadrilla con cuantos volaron (en la misma letra de rotulo, sin la
// manuscrita); despues «ELEGI TU AVION» como rotulo de la lista. A la derecha, el avion en la pantalla verde.
// (5/12, el autor: "revisar la distribucion de informacion, hay cosas muy juntas, el cuadrado del avion muy abajo"): el
// encabezado en tres grupos con aire entre ellos —la salida (nombre y fecha), la escuadrilla (quien y cuantos) y la
// MISION—, «ELEGI TU AVION» separado de la mision, y la pantalla verde arranca a la altura de la primera fila de la
// lista (y0 - 12, donde empieza su resalte) en vez de al lado del encabezado; el avion y sus iconos, mas juntos adentro.
const LAV = { mon: { x: NW - 30 - 192, y: 110, w: 192, h: 124 }, planoY: 40 };
/** LA MISION DE LA ESCUADRILLA MARCADA (29/11), en su hoja DEBAJO de la lista (22/12, el autor: "la mision cambia segun avion asi qe
 *  deberia estar abajo… esta mal q si cambio algo de abajo me cambie algo arriba"). El alto es el del texto mas largo de la salida: al
 *  cambiar de fila no salta nada. Sin mision en la fila, no hay hoja. */
function misionAvion(m, sel, G, FILA) {
  const a = m.aviones[sel]; if (!a || !a.mision) return;
  const x = G.x - 11, an = G.an + 22, PAD = 11, LH = 11.5, letra = () => { ctx.font = fuenteCruda('SpecialElite', 9); };
  letra();
  const parte = q => (q.mision ? lineasDe(tx(q.mision), an - PAD * 2) : []), n = Math.max(...m.aviones.map(q => parte(q).length));
  const y = G.y0 + m.aviones.length * FILA + 6, al = 24 + n * LH;
  hojaPegada(x, y, an, al, { dobla: false, id: 'mision|' + m.id, sin: ['t', 'b', 'l', 'bl', 'br'] });
  ctx.textAlign = 'left'; ctx.fillStyle = UI.sello; ctx.font = menuFont(8.5); ctx.fillText(enMayus(T('libroMision')), x + PAD, y + 14);
  letra(); ctx.fillStyle = UI.tinta; parte(a).forEach((l, i) => ctx.fillText(l, x + PAD, y + 27 + i * LH));
}
export function drawLibroAvion(w) {
  // EN SU HOJA, A MAQUINA (22/12, el autor: "a medida que nos vamos metiendo en la historia van apareciendo papeles, máquinas de escribir…"):
  // la salida, la escuadrilla y la lista, en un solo papel; la MISION sigue en el suyo, debajo. Con `cuantos y que llevan` a la vista en
  // todas las filas, como en el LIBRO: al cambiar de fila no se mueve nada
  const m = w.m, G = LIBRO_AV_ROWS, textos = m.aviones.map((a, i) => libroAvText(m)({ i })), X = G.x, AN = G.an;
  // la fila, del alto de la que mas renglones chicos lleva: al cambiar de una a otra no salta nada
  const chicos = textos.map(t => renglonesChicos(t.desc, AN)), FILA = altoFila(Math.max(...chicos.map(l => l.length)));
  veloLista(); tituloSub();
  hojaPegada(X - 20, 10, AN + 34, G.y0 + textos.length * FILA - 18, { dobla: false, cintas: [], id: 'escuadrilla|' + m.id });
  const tit = enMayus(nombreMenu(tx(m.name)));
  tituloLogo(tit, X, 36, Math.min(15, 15 * AN / anchoTitulo(tit, 15)), UI.sello);
  // LA ESCUADRILLA, con la salida y antes de la lista (23/11, el autor: "el nombre de la escuadrilla y demas tiene que
  // estar arriba, antes de ELEGI TU AVION"); sin el renglon de cuantos volaron, que ya lo dice cada fila (5/12)
  ctx.textAlign = 'left';
  entra(fechaMin(tx(m.fecha)) + ' · ' + m.hora, X, 50, maquina, LETRA_MAQ.detalle, AN, UI.tinta);
  entra(nombreMenu(tx(m.escuadrilla)), X, 61, maquina, LETRA_MAQ.detalle, AN, UI.tinta);
  rotuloParte(enMayus(T('libroElegir')), X, G.y0 - 19, AN);
  textos.forEach((t, i) => filaMaquina({ x: X, y: G.y0 + i * FILA, ancho: AN, nombre: enMayus(chica(t.name)), lineas: chicos[i], on: i === w.sel, col: i === w.sel ? UI.sello : UI.tinta }));
  misionAvion(m, w.sel, G, FILA);
  // EL AVION, en la pantalla verde: la ilustracion del selector, y debajo sus iconos (panelCapacidades, que se dibuja en
  // la grilla de DISEÑO — por eso el rectangulo nativo va dividido por U)
  const M = LAV.mon;
  const a = m.aviones[w.sel], pl = a && PLANES.find(p => p.key === a.plane);
  hojaPegada(M.x, M.y, M.w, M.h, { dobla: false, id: 'libro|' + m.id + '|' + w.sel, sin: ['bl', 'br', 'b', 'l', 't1'] });   // (21/12) una hoja por avion; las cintas, lejos de la lista y de los iconos
  if (pl && pl.ready) {
    const PW = 164, PH = Math.round(PW * pl.h / pl.w);
    ctx.drawImage(pl.img, M.x + (M.w - PW) / 2, Math.round(M.y + LAV.planoY - PH / 2), PW, PH);   // (22/12, el autor: "no hace fatla q se mueva el avion, es una hoja")
  }
  if (pl) {
    ctx.save(); ctx.scale(U, U);
    panelCapacidades(pl, { x: (M.x + 7) / U, y: (M.y + M.h - 42) / U, w: (M.w - 14) / U, h: (FICHA_PIE - 1) }, w.mouse, w.cap, true);   // (21/12) el libro: sin lo de los modos sueltos
    ctx.restore();
  }
}

// ---------- JUEGO RAPIDO (submenu de los modos sueltos) ----------
// Los cuatro modos que se juegan sin guion. PASADAS MORTALES es el banco de pruebas de la fase
// PASADA, igual que MINUTOS SAGRADOS lo es del ARENA: se entra DERECHO al climax, sin pasillo.
function quickText(r) {
  if (r.back) return { name: T('menuBack'), desc: T('menuBackDesc') };
  if (r.id === 'cycle') return { name: T('modeCycle'), desc: T('modeCycleDesc') };
  if (r.id === 'survival') return { name: T('modeSurvival'), desc: T('modeSurvivalDesc') };
  if (r.id === 'persec') return { name: T('modePersec'), desc: T('modePersecDesc') };
  if (r.id === 'islas') return { name: T('modeIslas'), desc: T('modeIslasDesc') };
  if (r.id === 'vientos') return { name: T('modeVientos'), desc: T('modeVientosDesc') };
  if (r.id === 'vientos_paz') return { name: T('vientosPaz'), desc: T('vientosPazDesc') };
  if (r.id === 'vientos_destreza') return { name: T('vientosDestreza'), desc: T('vientosDestrezaDesc') };
  if (r.id === 'destreza_pasa') return { name: T('destrezaPasa'), desc: T('destrezaPasaDesc') };
  if (r.id === 'destreza_tiro') return { name: T('destrezaTiro'), desc: T('destrezaTiroDesc') };
  if (r.id === 'destreza_ambas') return { name: T('destrezaAmbas'), desc: T('destrezaAmbasDesc') };
  if (r.id === 'arena') return { name: T('modeArena'), desc: T('modeArenaDesc') };
  // CONTRARRELOJ (21/12): la fila de ARCADE, el TIEMPO, los AROS de cada nivel con lo que pagan, y APOSTAR DE NUEVO
  if (r.id === 'contrarreloj') return { name: T('modeCR'), desc: T('modeCRDesc') };
  if (r.id === 'cr_otra') return { name: T('crOtra'), desc: T('crOtraDesc') };
  if (r.id && r.id.startsWith('cr_')) return { name: T('cr_' + r.seg), desc: T('crSegDesc', { n: CONTRARRELOJ.AROS[r.seg][CONTRARRELOJ.AROS[r.seg].length - 1] }) };
  if (r.id && r.id.startsWith('crn_')) return { name: T('crn_' + r.nivel) + ' · ' + T('crAros', { n: r.aros }),
    desc: r.disabled ? T('crSinPuntos') : T('crnDesc', { g: crNum(r.gana), x: crPaga(r.nivel) }) };
  // las cuatro del MODO DEV: los mismos rotulos que tenian en el menu principal
  if (r.id === 'pruebas') return { name: T('modePruebas'), desc: T('modePruebasDesc') };
  if (r.id === 'cines') return { name: T('modeCines'), desc: T('modeCinesDesc') };
  if (r.id === 'maniobras') return { name: T('modeManiobras'), desc: T('modeManiobrasDesc') };
  if (r.id === 'misiones') return { name: T('modeMisiones'), desc: T('modeMisionesDesc') };
  if (r.id === 'smallmusica') return { name: T('modeSmallMusica'), desc: T('modeSmallMusicaDesc') };
  return { name: T('modePasada'), desc: T('modePasadaDesc') };
}
// JUEGO RAPIDO tiene GEOMETRIA PROPIA, y es por una cuenta: con la entrada de PERSECUCION son SEIS
// filas, y con el paso de la campaña (y0 96, rh 34) la ultima cae en y=266 — su descripcion, que va
// 14 px mas abajo, se sale de los 270 de alto de la pantalla. Apretando a rh 29 y subiendo el
// arranque, la sexta termina en 255 y el resalte cierra en 261. La campaña conserva su paso porque
// sus filas llevan encabezados de seccion y ahi el aire hace falta.
export const QUICK_ROWS = { y0: 92, rh: 25, headH: 14 };   // 36: aire entre resaltes (13/10)
export function drawQuickMenu(w) { drawRowMenu(w, w.titulo || (w.dev ? 'devTitle' : 'quickTitle'), quickText, QUICK_ROWS); }

/** LA PREGUNTA DE DESTREZA (5/12, el autor: "solo atravesar, solo disparos o ambas… y ahi agregamos la explicacion de que
 *  hacer"): las tres filas de JUEGO RAPIDO y la leyenda de los colores — el aro amarillo con el sol se atraviesa,
 *  el rojo con la mira se baja a balazos, el de mitad y mitad, como quieras. La eleccion marcada prende su aro (MIXTO, los tres).
 *  (21/12, el autor: "Toda la parte de los aros qe se muestra abajo podria estar en la parte derecha en una seccion cuadrada qe
 *  sobra a la derecha"): la leyenda va en una CHAPA a la derecha, un aro por renglon; abajo no queda nada. Chapa y no papel:
 *  el canto plateado del aro amarillo sobre papel claro no se ve. */
const DESTREZA_LEY = { x: 318, y: 96, w: 140, h: 136 };
export function drawDestrezaMenu(w) {
  drawRowMenu(w, w.titulo, quickText, QUICK_ROWS);
  const id = (w.rows[w.sel] || {}).id;
  const items = [['pasa', 'destrezaLeyPasa'], ['tiro', 'destrezaLeyTiro'], ['ambos', 'destrezaLeyAmbos']];
  const { x, y, w: an, h: al } = DESTREZA_LEY;
  ctx.save();
  // (21/12, el autor via DEMO: "estilo de UI similar al nuevo con hojas y demas, quizas los circulos dibujados por JUAN ?"): una HOJA
  // pegada con cinta, como los menus del rediseño; titulo y rotulos a maquina, y los tres aros dibujados a lapiz de color por Juan
  // (sobre el papel claro el aro plateado no se veia: a lapiz, en ocre y rojo, si). La prendida: entera y subrayada a mano; las otras, apagadas
  hojaPegada(x, y, an, al, { id: 'destreza', sin: ['l'] });
  ctx.textAlign = 'center'; ctx.fillStyle = UI.tintaBaja;
  const tit = T('destrezaLeyTit');
  for (const n of [9, 8.5, 8]) { ctx.font = fuenteCruda('SpecialElite', n); if (ctx.measureText(tit).width <= an - 18) break; }   // (como el titulo de CONTRARRELOJ, si entra en un renglon)
  const pal = tit.split(' '), lin = [];
  for (const p of pal) { const l = lin.length ? lin[lin.length - 1] + ' ' + p : p; if (lin.length && ctx.measureText(l).width <= an - 18) lin[lin.length - 1] = l; else lin.push(p); }
  lin.forEach((l, i) => ctx.fillText(l, x + an / 2, y + 20 + i * 10));
  const y0 = y + 29 + lin.length * 10, paso = (y + al - 12 - y0) / 3;
  items.forEach(([t, k], i) => {
    const cy = y0 + paso * (i + 0.5), cx = x + 24, on = id === 'destreza_ambas' || id === 'destreza_' + t;
    ctx.globalAlpha = on ? 1 : 0.35;
    aroLapiz(cx, cy, 9, t, i);
    ctx.textAlign = 'left'; ctx.font = fuenteCruda('SpecialElite', 9); ctx.fillStyle = UI.tinta;
    const tx = cx + 20, txt = T(k);
    ctx.fillText(txt, tx, cy + 3.5);
    if (on) {   // el subrayado, a mano: un trazo de lapiz apenas torcido
      const tw = ctx.measureText(txt).width;
      ctx.strokeStyle = grano(GRAFITO_LAPIZ); ctx.lineWidth = 1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx - 1, cy + 7); ctx.quadraticCurveTo(tx + tw / 2, cy + 8.2 + (i % 2 ? -0.6 : 0.6), tx + tw + 2, cy + 6.6); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  ctx.restore();
}
// los lapices de color de Juan: el amarillo del aro hecho ocre (el amarillo claro no se lee en el papel) y el rojo
const LAPIZ_ARO = { pasa: '#c08a12', tiro: '#b3301f' };
/** Un aro de la leyenda, A LAPIZ: dos pasadas de trazo apenas desparejo (como un circulo hecho a mano, que no cierra justo), el
 *  amarillo con un punto en el medio, el rojo con su mira, el de mitad y mitad partido. */
function aroLapiz(cx, cy, r, t, sem) {
  let q = 11 + sem * 7;
  const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const arco = (a0, a1, col, pasadas = 2) => {
    for (let p = 0; p < pasadas; p++) {
      ctx.strokeStyle = grano(col); ctx.lineWidth = p ? 0.9 : 1.4;
      const dr = (rnd() - 0.5) * 0.9, ex = 0.12 + rnd() * 0.2, n = 28;
      ctx.beginPath();
      for (let k = 0; k <= n; k++) {
        const a = a0 + (a1 - a0 + (a1 - a0 > 6 ? ex : 0)) * k / n, rr = r + dr + Math.sin(a * 3 + p * 2 + sem) * 0.45;
        const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.97;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
  };
  if (t === 'ambos') { arco(Math.PI / 2, Math.PI * 1.5, LAPIZ_ARO.tiro); arco(-Math.PI / 2, Math.PI / 2, LAPIZ_ARO.pasa); }
  else arco(-0.6, Math.PI * 2 - 0.6, LAPIZ_ARO[t]);
  if (t === 'pasa') {   // el sol: un puntito rellenado a lapiz
    ctx.fillStyle = grano(LAPIZ_ARO.pasa); ctx.beginPath(); ctx.arc(cx + 0.2, cy - 0.1, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  if (t === 'tiro') {   // la mira, dos rayas a pulso
    ctx.strokeStyle = grano(LAPIZ_ARO.tiro); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - r + 2.5, cy + 0.3); ctx.lineTo(cx + r - 2, cy - 0.3); ctx.moveTo(cx - 0.3, cy - r + 2.5); ctx.lineTo(cx + 0.4, cy + r - 2); ctx.stroke();
  }
  ctx.restore();
}

// ---------- CONTRARRELOJ (21/12, data/contrarreloj.js) ----------
// Las tres pantallas de la apuesta son filas de ARCADE (drawRowMenu) y, a la derecha, UNA HOJA pegada como la de DESTREZA,
// a maquina: en el TIEMPO, tus puntos, lo que se pone y tus mejores apuestas; en los AROS, la cuenta de la elegida; en el
// RESULTADO, como termino y lo que le hizo a la cuenta. Los numeros, con el punto de los miles del idioma.
const crNum = n => Math.round(n || 0).toLocaleString(getLang() === 'en' ? 'en-US' : 'es-AR');
const crPaga = nivel => 'x' + String(CONTRARRELOJ.PAGA[nivel]).replace('.', getLang() === 'en' ? '.' : ',');
const crTiempo = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const CR_VERDE = '#3f6b2a';   // (el verde de lo ganado, oscuro: se lee sobre el papel)
const CR_HOJA = { x: 300, y: 92, w: 160, h: 158 };
// cada pantalla, pegada distinto (21/12, el autor: "qe no sea siempre la misma inclinacion"): [u, v, angulo] de cada cinta
const CR_CINTAS = { cr: [[1, 0, 0.85], [0, 1, 0.62]], crapuesta: [[0, 0, -0.62], [1, 0, 0.95]], crfin: [[1, 0, 0.6], [0, 1, 0.98]] };
const CR_TITULO = { cr: 'crTitTiempo', crapuesta: 'crTitAros', crfin: 'modeCR' };
export function drawContrarreloj(w) {
  drawRowMenu(w, CR_TITULO[w.vista] || 'modeCR', quickText, QUICK_ROWS);
  const { x, y, w: an, h: al } = CR_HOJA, cx = x + an / 2, X0 = x + 12, X1 = x + an - 12;
  ctx.save();
  hojaPegada(x, y, an, al, { id: 'cr|' + w.vista, cintas: CR_CINTAS[w.vista] });   // (21/12, el autor: "las cintas estan mal puestas, mas encima de los bordes")
  const maq = (n, col = UI.tinta) => { ctx.font = fuenteCruda('SpecialElite', n); ctx.fillStyle = col; };
  /** un renglon rotulo ...... valor */
  const renglon = (yy, rot, val, col = UI.tinta) => {
    ctx.textAlign = 'left'; maq(8, UI.tintaBaja); ctx.fillText(rot, X0, yy);
    ctx.textAlign = 'right'; maq(9, col); ctx.fillText(val, X1, yy);
  };
  const raya = yy => { ctx.strokeStyle = grano(GRAFITO_LAPIZ); ctx.lineWidth = 0.8; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(X0, yy); ctx.quadraticCurveTo(cx, yy + 0.8, X1, yy - 0.3); ctx.stroke(); ctx.globalAlpha = 1; };
  /** un texto que se parte en renglones del ancho de la hoja */
  const parrafo = (yy, txt, n = 7.5, col = UI.tintaBaja, paso = 9) => {
    maq(n, col); ctx.textAlign = 'center';
    const pal = String(txt).split(' '), lin = [];
    for (const p of pal) { const l = lin.length ? lin[lin.length - 1] + ' ' + p : p; if (lin.length && ctx.measureText(l).width <= an - 22) lin[lin.length - 1] = l; else lin.push(p); }
    lin.forEach((l, i) => ctx.fillText(l, cx, yy + i * paso));
    return yy + lin.length * paso;
  };
  ctx.textAlign = 'center'; maq(9, UI.tintaBaja);
  if (w.vista === 'crfin' && w.corrida) {
    const c = w.corrida, gano = c.fin === 'ganada', neto = gano ? c.gana : -c.apuesta;
    ctx.fillText(T('crFin_' + c.fin), cx, y + 20);
    maq(18, gano ? CR_VERDE : UI.sello); ctx.fillText((gano ? '+' : '−') + crNum(Math.abs(neto)), cx, y + 44);
    maq(7.5, UI.tintaBaja); ctx.fillText(T('crPuntos'), cx, y + 54);
    raya(y + 62);
    renglon(y + 76, T('crRotAros'), c.cuenta + ' / ' + c.aros);
    renglon(y + 89, T('crRotTiempo'), crTiempo(c.t) + ' / ' + crTiempo(c.seg));
    renglon(y + 102, T('crRotPusiste'), crNum(c.apuesta));
    raya(y + 110);
    renglon(y + 124, T('crRotCuenta'), crNum(c.despues != null ? c.despues : w.puntos));
    if (gano && w.puesto >= 0) parrafo(y + 141, T('crEntro', { n: w.puesto + 1 }), 8, UI.sello);
  } else if (w.vista === 'crapuesta') {
    const fila = w.rows[w.sel] || {}, nivel = fila.nivel || w.eleccion.nivel, seg = w.eleccion.seg;
    ctx.fillText(T('crHojaApuesta'), cx, y + 20);
    raya(y + 27);
    renglon(y + 42, T('crRotTiempo'), crTiempo(seg));
    renglon(y + 55, T('crRotAros'), String(fila.aros || '—'));
    renglon(y + 68, T('crRotPaga'), crPaga(nivel));
    raya(y + 76);
    if (w.apuesta) {
      renglon(y + 90, T('crRotPones'), crNum(w.apuesta));
      renglon(y + 103, T('crRotSiLlegas'), '+' + crNum(fila.gana), CR_VERDE);
      renglon(y + 116, T('crRotSiNo'), '−' + crNum(w.apuesta), UI.sello);
      parrafo(y + 133, T('crReglas'));
    } else {
      renglon(y + 90, T('crRotCuenta'), crNum(w.puntos));
      parrafo(y + 108, T('crFalta', { n: crNum(CONTRARRELOJ.MINIMO - w.puntos) }), 8, UI.sello);
    }
  } else {
    // (21/12, el autor: "no entiendo aca porqe dice tu apuesta si no seleccione nada"): todavia no hay apuesta — los puntos que
    // tenes, lo que arriesga cada una (o lo que falta para poder) y las que ganaste
    ctx.fillText(T('crRotCuenta'), cx, y + 20);
    maq(16); ctx.fillText(crNum(w.puntos), cx, y + 38);
    const yy = w.apuesta ? parrafo(y + 51, T('crArriesga', { n: crNum(w.apuesta) })) : parrafo(y + 51, T('crFalta', { n: crNum(CONTRARRELOJ.MINIMO - w.puntos) }), 7.5, UI.sello);
    raya(yy - 2);
    ctx.textAlign = 'center'; maq(8, UI.tintaBaja); ctx.fillText(T('crMejores'), cx, yy + 11);
    const L = (w.mejores || []).slice(0, CONTRARRELOJ.MEJORES);
    if (!L.length) parrafo(yy + 24, T('crSinMejores'));
    L.forEach((m, i) => renglon(yy + 24 + i * 11, (i + 1) + '. ' + T('crAros', { n: m.aros }) + ' · ' + crTiempo(m.seg), '+' + crNum(m.gana)));
  }
  ctx.restore();
}

// ---------- PRUEBAS (el catalogo de momentos, COMO_PROBAR §4) ----------
// Los textos de cada momento vienen en la propia fila (`titulo`/`desc` de data/pruebas.js): a
// diferencia de los otros dos submenus, este no traduce sus entradas — son rotulos de una
// herramienta de autor, como los nombres de campaña. El MARCO (titulo, ATRAS) si esta traducido.
function pruebaText(r) {
  if (r.back) return { name: T('menuBack'), desc: T('menuBackDesc') };
  return { name: r.titulo, desc: r.desc };
}
// GEOMETRIA PROPIA otra vez, y por la misma cuenta de siempre: son 27 filas. El paso es el MISMO
// que el de JUEGO RAPIDO (rh 29), que es el minimo con el que la descripcion de una fila no se
// pega al nombre de la siguiente — con rh 26 entraba una fila mas y se leia como un bloque solo.
// La cuenta del peor caso, con un encabezado adentro de la ventana: 84 + 18 + 4×29 = 218 para la
// sexta, su descripcion en 232 y el resalte cerrando en 238, dentro de los 270 de alto.
// (22/10, el autor: "falta mas espacio abajo"): eran 5 filas fijas y con las filas compactas quedaba media
// pantalla vacia. Ahora el tope lo pone la ALTURA (drawRowMenu corta en TOPE), con un techo de 11 filas.
export const PRUEBA_ROWS = { y0: 84, rh: 23, headH: 12 };   // (13/12: sin techo de 11 — con las filas mas juntas entran mas)
// …y donde abajo va un renglon de contexto (las variantes de una maniobra), la lista corta antes
const PRUEBA_ROWS_PIE = { ...PRUEBA_ROWS, tope: 40 };
export function drawPruebasMenu(w) { drawRowMenu(w, 'pruebasTitle', pruebaText, PRUEBA_ROWS); }

// ---------- CINEMATICAS (el catalogo del DIRECTOR, PLAN_DIRECTOR_CINEMATICAS §5) ----------
// La puerta hermana de PRUEBAS, y con la misma mecanica: titulo + detalle por fila y ENTER la
// reproduce. La diferencia esta en de donde sale la lista — no hay un catalogo escrito a mano,
// se deriva de las timelines de data/cines.js. Una cinematica nueva aparece sola.
//
// Tampoco se traducen las entradas (mismo criterio que PRUEBAS): son rotulos de herramienta de
// autor. El MARCO —titulo de la pantalla y ATRAS— si esta en los dos idiomas.
function cineText(r) {
  if (r.back) return { name: T('menuBack'), desc: T('menuBackDesc') };
  return { name: r.titulo, desc: r.desc };
}
// MISMA GEOMETRIA que PRUEBAS, a proposito: son la misma herramienta con dos catalogos, y que se
// muevan igual es lo que hace que se sientan la misma puerta.
export function drawCinesMenu(w) { drawRowMenu(w, 'cinesTitle', cineText, PRUEBA_ROWS); }

// ---------- EL MENU MANIOBRAS (PLAN_MANIOBRAS_FASES) ----------
// Dos pantallas con la MISMA geometria que PRUEBAS y CINEMATICAS, por la misma razon de siempre:
// son la misma herramienta con otro catalogo, y que se muevan igual es lo que hace que se sientan
// la misma puerta. La primera lista las piruetas; la segunda, las tres presentaciones de la que
// elegiste — y lleva su nombre en el rotulo, para que no haya que acordarse de que se apreto.
function mvText(r) {
  // el ATRAS de las variantes vuelve UN nivel (a la lista), no al menu principal — y el renglon
  // tiene que decir a donde va: un "volver al menu principal" que no vuelve ahi es una mentira
  // chica que igual se paga en confianza.
  if (r.back) return { name: T('menuBack'), desc: T(r.volver || 'menuBackDesc') };
  return { name: nombreMenu(txDato(r.titulo)), desc: r.desc };
}
export function drawManiobrasMenu(w) { drawRowMenu(w, 'mvTitle', mvText, PRUEBA_ROWS); }
export function drawMvVarsMenu(w) {
  drawRowMenu(w, 'mvVarsTitle', mvText, PRUEBA_ROWS_PIE);
  // EL NOMBRE DE LA MANIOBRA, abajo de todo: el mismo lugar donde el selector de misiones pone la
  // libreta. Es contexto —"esto es de lo que estamos hablando"— y no una fila elegible.
  if (!w.mv) return;
  ctx.textAlign = 'left'; ctx.font = labelFont(8); ctx.fillStyle = P.dim;
  ctx.fillText(T('mvTitle').split('·')[0].trim(), 40, NH - 30);
  ctx.font = descFont(11); ctx.fillStyle = P.acento;
  ctx.fillText(nombreMenu(txDato(w.mv.titulo)) + '   ·   ' + w.mv.desc, 40, NH - 18);
}

// ---------- EL SELECTOR DE MISIONES (PLAN_MISIONES_FASES §1, fase S1) ----------
// La herramienta: la campaña entera listada, y ENTER vuela ESA mision sola. Igual que el catalogo
// de PRUEBAS, las entradas NO se traducen: son los nombres y las fechas de data/missions.js, que
// es donde ya viven. El marco (rotulo, ATRAS, el pie del toggle) si esta en los dos idiomas.
//
// La descripcion de cada fila dice las tres cosas por las que uno elige una mision para probarla:
// CUANDO pasa, CONTRA QUE se vuela y COMO termina. El climax sale de `climaxOf` —la misma funcion
// que consulta el juego— y no de una tabla aparte: si una mision cambia de desenlace, esta lista
// lo dice sola.
function misionText(r) {
  if (r.back) return { name: T('menuBack'), desc: T('menuBackDesc') };
  const m = MISSIONS[r.i], cl = climaxOf(m);
  const blanco = m.goal.kind === 'ship' ? nombreMenu(m.goal.ship) : m.goal.meters + ' m';
  return {
    name: (r.i + 1) + '.  ' + nombreMenu(tx(m.name)),
    desc: tx(m.date) + '   ·   ' + blanco + '   ·   ' + (cl || T('misClimaxNo')),
  };
}
// LA LIBRETA DE LA FILA ELEGIDA: con que piruetas se va a volar esa mision. Va abajo de todo y
// solo de la fila con el cursor —no en cada renglon— porque es un dato de PREPARACION, no de
// eleccion: no se elige una mision POR su loadout, pero antes de apretar ENTER hay que saber con
// que avion se sale. Es ademas la mitad visible de "real real": el numero de al lado dice cuantas
// de las doce se ganaron a esa altura de la campaña.
function drawLoadout(i) {
  const ids = loadoutAt(i);
  ctx.textAlign = 'left'; ctx.font = labelFont(8);
  ctx.fillStyle = P.dim;
  ctx.fillText(T('misLibreta', { n: ids.length, m: BANCO.length }), 40, NH - 30);
  ctx.font = descFont(9); ctx.fillStyle = ids.length ? P.foam : P.ink;
  // los nombres completos no entran (doce mejoras de hasta 15 caracteres): va la lista corta y,
  // pasadas unas cuantas, se corta con puntos suspensivos — el numero de arriba dice el total.
  const nombres = ids.map(id => nombreMenu(txDato((BANCO.find(u => u.id === id) || {}).name)) || id);
  let txt = nombres.length ? nombres.join(' · ') : T('misLibretaVacia');
  while (txt.length > 88 && nombres.length > 1) { nombres.pop(); txt = nombres.join(' · ') + ' …'; }
  ctx.fillText(txt, 40, NH - 19);
}
// GEOMETRIA: son 12 misiones + ATRAS, sin encabezados, con el mismo paso de 29 que PRUEBAS y
// JUEGO RAPIDO. La ventana es de SEIS y la cuenta es de las que hay que hacer con la captura
// puesta al lado: con siete, la septima fila cae en 84 + 6×29 = 258 y su DESCRIPCION —que va 14 px
// mas abajo— aterriza en 272, fuera de los 270 de alto, encima del pie del toggle. Con seis, la
// ultima cierra en 229, su descripcion en 243, y abajo queda el aire del [H].
// El PIE crecio de una linea a TRES (la libreta: rotulo + lista, y abajo el toggle), asi que la
// ventana baja de seis filas a CINCO. La cuenta, otra vez con la captura al lado: con seis, la
// sexta descripcion aterriza en 243 y el rotulo de la libreta arranca en 240 — se superponen, y
// se ve (se vio: la fila 8 quedo escrita encima de "LIBRETA DEL PICHON"). Con cinco, la ultima
// descripcion cierra en 214 y quedan 26 px de aire antes del pie.
export const MIS_ROWS = { y0: 84, rh: 23, headH: 12, tope: 40 };   // (13/12: corta antes del pie de tres renglones por ALTURA, no por cantidad)
export function drawMisionesMenu(w) {
  drawRowMenu(w, 'misTitle', misionText, MIS_ROWS);
  // EL MODO DE APERTURA, al pie y siempre visible. Va afuera de drawRowMenu —y no como una fila
  // mas de la lista— porque no es algo que se ELIJA de la lista: es COMO va a arrancar lo que
  // elijas, y una fila que no se puede confirmar en el medio de doce que si, se lee como un error.
  ctx.textAlign = 'left';
  // EL MODO: los tres se listan SIEMPRE y se resalta el activo, en vez de mostrar solo el vigente.
  // Un toggle que cicla y solo canta su estado obliga a apretarlo para descubrir que mas hay; con
  // los tres a la vista se sabe de antemano cuantas veces hay que apretar y a donde se llega.
  const modos = ['juego', 'cine', 'ambas', 'radio'];
  let mx = 40;
  ctx.font = descFont(9);
  ctx.fillStyle = P.dim; ctx.globalAlpha = 0.7;
  ctx.fillText(T('misModoLbl'), mx, NH - 8);
  mx += ctx.measureText(T('misModoLbl')).width + 8;
  for (const m of modos) {
    const on = m === w.modo, txt = enMayus(T('misModo_' + m));
    ctx.fillStyle = on ? P.acento : P.dim;
    ctx.globalAlpha = on ? 1 : 0.55;
    ctx.fillText(on ? '[' + txt + ']' : ' ' + txt + ' ', mx, NH - 8);
    mx += ctx.measureText(on ? '[' + txt + ']' : ' ' + txt + ' ').width + 6;
  }
  ctx.globalAlpha = 1;
  const r = w.rows[w.sel];
  if (r && !r.back) drawLoadout(r.i);
}

// una fila de partida guardada: 'EL CUADERNO DE MATEO · MISION 2 · 1234 PTS · 05/08 21:33'
function saveLabel(r) {
  const camp = nombreMenu(tx((CAMPAIGNS[r.camp] || CAMPAIGNS[0]).name));
  return enMayus(camp + '  ·  ' + T('missionShort', { n: (r.level || 0) + 1 }))
    + '  ·  ' + (r.score || 0) + ' pts  ·  ' + fmtDate(r.ts);
}

// ---------- LISTA DE PARTIDAS GUARDADAS (cargar desde CONTINUAR) ----------
export function drawSaves(w) {
  // EN PAPEL (22/12): se llega desde HISTORIA, asi que es una hoja mas, escrita a maquina y del tamaño de lo que tiene
  veloLista();
  ctx.textAlign = 'center'; ctx.fillStyle = P.acento; ctx.font = titleFont(26);
  tituloSub();
  const x = 40, y0 = 100, rh = 17, tope = NW - x - 34, tit = enMayus(T('savesTitle'));
  const filas = w.list.length ? w.list.map(r => chica(saveLabel(r))) : [T('savesEmpty')];   // (vacia no deberia pasar: CONTINUAR no se ofrece sin partidas)
  const an = Math.min(tope, Math.ceil(Math.max(anchoTitulo(tit, HOJA_TIT), ...filas.map(f => { ctx.font = maqNombre(); return ctx.measureText(f).width; }))));
  hojaPegada(x - 20, y0 - 46, an + 36, 50 + filas.length * rh, { dobla: false, cintas: [], id: 'menu|' + tit });
  tituloLogo(tit, x, y0 - 20, HOJA_TIT, UI.sello);
  ctx.textAlign = 'left';
  filas.forEach((f, i) => {
    const y = y0 + 2 + i * rh, on = !!w.list.length && i === w.sel, col = on ? UI.sello : UI.tinta;
    if (on) insignia(x, y, an, col);
    entra(f, x, y, maquina, LETRA_MAQ.nombre, an, col);
  });
}

// ---------- CONTROLES, POR CATEGORIAS (17/11, data/controles.js) ----------
// Una pestaña por categoria (◄ ►), y adentro una tabla corta: lo que hace · TECLADO · JOYSTICK, con las
// teclas en TECLAS DIBUJADAS (una cajita por alternativa) para que se lean de un vistazo. PIRUETAS es otra
// forma: el catalogo de maniobras en dos columnas, cada una con su combo. La comparten OPCIONES y la PAUSA:
// `w.tab` es la pestaña, `w.padTxt` traduce los botones al mando conectado, `w.velo` = sobre el juego.
export const CTRL_N = CTRL_CATEGORIAS.length;
/** Una tecla dibujada: el texto adentro de una cajita. Devuelve el ancho que ocupo. */
function teclaCaja(txt, xDer, y, on) {
  ctx.font = labelFont(8);
  const w = Math.ceil(ctx.measureText(txt).width) + 8, x = xDer - w;
  ctx.fillStyle = '#0d1418'; ctx.globalAlpha = 0.9; ctx.fillRect(x, y - 8, w, 11); ctx.globalAlpha = 1;
  ctx.strokeStyle = on ? P.acento : '#4c5b62'; ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y - 8.5, w - 1, 11);
  ctx.fillStyle = on ? P.foam : P.ink; ctx.textAlign = 'left';
  ctx.fillText(txt, x + 4, y);
  return w;
}
/** Los iconitos de la pestaña PIRUETAS: un teclado y un joystick, de 8x5, en el acento apagado. */
function iconoTeclado(x, y) {
  ctx.fillStyle = '#7d8f95'; ctx.fillRect(x, y, 8, 5);
  ctx.fillStyle = '#0b1013';
  for (let i = 0; i < 3; i++) ctx.fillRect(x + 1 + i * 2.2, y + 1, 1.2, 1);
  ctx.fillRect(x + 2, y + 3, 4, 1);
}
function iconoJoy(x, y) {
  ctx.fillStyle = '#7d8f95';
  ctx.fillRect(x + 1, y + 1, 7, 3); ctx.fillRect(x, y + 2, 9, 3);
  ctx.fillStyle = '#0b1013'; ctx.fillRect(x + 2, y + 2, 1, 1); ctx.fillRect(x + 6, y + 2, 1, 1);
}
/** Una fila de alternativas ('X · ESPACIO · K') como teclas, alineadas a la derecha en `xDer`. */
function teclas(txt, xDer, y) {
  if (!txt || txt === '—') { ctx.textAlign = 'right'; ctx.fillStyle = '#4a565c'; ctx.font = labelFont(8); ctx.fillText('—', xDer, y); return; }
  const alts = String(txt).split('·').map(t => t.trim()).filter(Boolean);
  let x = xDer;
  for (let i = alts.length - 1; i >= 0; i--) {
    x -= teclaCaja(alts[i], x, y, false);
    if (i > 0) { ctx.textAlign = 'center'; ctx.fillStyle = P.dim; ctx.font = labelFont(7); ctx.fillText(T('glO'), x - 6, y - 1); x -= 12; }
  }
}
export function drawControles(w) {
  // (22/12) sobre la foto del menu, o sobre el vuelo si se abre en la pausa (`velo: false`: la pausa ya puso el suyo). Nada opaco: tapaba el dibujo
  if (w.velo !== false) veloAncho(0.42);
  if (w.foco === 'mio' && w.edita) { drawPersonalizada(w.edita); return; }
  const cat = CTRL_CATEGORIAS[(w.tab + CTRL_N) % CTRL_N], padTxt = w.padTxt || (t => t);
  // (21/11: el titulo a la izquierda para dejarle la derecha al switch TECLADO ↔ JOYSTICK)
  tituloFoto('optSecCtrl', 37, 150);
  const conf = !!cat.lamina && (w.joy ? confElegible() : confTecElegible()), suya = w.joy ? mandoMio() : tecMia(), mira = w.joy ? padInfo.conf : padInfo.confTec, enUso = w.enUso || mira, previa = mira !== enUso;
  CONF_HIT.length = 0;
  switchMando(mandoPos(), w.foco === 'switch');
  // LAS PESTAÑAS: todas a la vista, la elegida encendida y subrayada
  ctx.font = letraPestania();
  const anchos = CTRL_CATEGORIAS.map(c => ctx.measureText(enMayus(T('ctrlCat_' + c.id))).width), sep = 25;
  let x = NW / 2 - (anchos.reduce((a, b) => a + b, 0) + sep * (CTRL_N - 1)) / 2;
  CTRL_CATEGORIAS.forEach((c, i) => {
    const on = c === cat;
    if (on) { insignia(x, 57, anchos[i], P.acento); ctx.font = letraPestania(); }
    ctx.textAlign = 'left'; ctx.fillStyle = on ? P.acento : P.ink;
    ctx.fillText(enMayus(T('ctrlCat_' + c.id)), x, 57); ctx.globalAlpha = 1;
    x += anchos[i] + sep;
  });

  const xa = 52, xv = NW - 52, xk = xv - 150;
  let yFin;
  if (cat.lamina) {
    // DISPOSICION: la lamina del tutorial (render/mando.js), del mando que elige el switch. Esta dibujada en la grilla de
    // diseño (320x180): se escala para que entre debajo de las pestañas sin su titulo (el de la pantalla ya lo dice)
    const k = (NH - 66 - 16) / (H - 36);
    // CENTRADA en lo que queda (23/11, el autor: "centralo"): lo que ocupa cada lamina en la grilla de diseño —el joystick,
    // el PNG y sus rotulos de y 37 a 118; el teclado entero con su leyenda y lo del mouse, de 36 a 156— va al medio del hueco (34 a 178).
    // El recorte arranca justo arriba de eso: el titulo propio de la lamina (EL JOYSTICK…) aca no va
    const [c0, c1] = w.joy ? [34, 118] : [36, mandoPos() ? 146 : 140], baja = (34 + 178) / 2 - (c0 + c1) / 2 + (w.joy ? 0 : mandoPos() ? 8 : 4);   // (el teclado, mas abajo: arriba tiene su selector)
    const oy = 66 - 34 * k + baja * k, techo = Math.max(66, oy + (c0 - 1) * k);
    ctx.save(); ctx.beginPath(); ctx.rect(0, techo, NW, NH - 14 - techo); ctx.clip();
    ctx.translate((NW - W * k) / 2, oy); ctx.scale(k, k);
    drawMando({ pad: !!w.joy, t: performance.now() / 1000, completo: true });
    ctx.restore();
    if (conf) { selectorConf(w.foco === 'conf', w.joy ? CONFS : CONFS_TEC, mira, enUso, w.joy ? 78 : 69); if ((suya || previa) && w.foco !== 'switch') botonArmar(w.joy ? bMio : bTec, w.joy, suya ? 'mioArmar' : 'confUsar'); }
    yFin = NH;
  } else if (cat.piruetas) {
    // DOS COLUMNAS de piruetas: el nombre y, debajo, como se pide
    // COMO PODERES DE PELEA (19/11, el autor: "las piruetas inmediatamente al lado del texto, en negrita y mas
    // espaciado, casi como poderes de Mortal Kombat, con icono de teclado y de joystick, y si son iguales, juntos"):
    // el nombre y, al lado, el combo en negrita con su icono. Teclado y joystick se piden casi siempre igual (las
    // flechas son la mano derecha en los dos): entonces van los dos iconos juntos; si no, una linea por cada uno.
    // (21/11, el autor: "un listado prolijo con todas las combinaciones, con los sticks y las presiones de botones o
    // teclas, con velocidad, veces o mantener; tiene que ser claro"): el nombre y DEBAJO como se hace (el ritmo, en
    // palabras); a la derecha el combo DIBUJADO (render/glifos.js `comboGlifos`), apretandose solo al tiempo real
    // UNA SOLA COLUMNA, UNA PIRUETA POR LINEA, CON SCROLL (21/11, el autor: "un listado, mas espacio a cada una"):
    // el nombre grande y debajo como se hace; a la derecha el combo dibujado, mas grande. ▲▼ / la ruedita recorren
    const ids = Object.keys(MOVES), joy = !!w.joy, tt = performance.now() / 1000;
    const y0 = 70, sc = Math.max(0, Math.min(pirScrollMax(), w.scroll | 0));
    const xg = xa + 150;
    for (let v = 0; v < PIR_VIS; v++) {
      const i = sc + v, id = ids[i];
      if (!id) break;
      const y = y0 + v * PIR_RH;
      if (i % 2) { ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.025; ctx.fillRect(xa - 8, y, xv - xa + 16, PIR_RH); ctx.globalAlpha = 1; }
      const fuente = comboPara(id, joy, padTxt);
      const cg = glifos.comboGlifos(fuente, joy, cfg.aim);
      ctx.textAlign = 'left'; ctx.fillStyle = P.foam; ctx.font = letraNombre();
      ctx.fillText(enMayus(nombreMenu(txDato(MOVES[id].name))), xa, y + 10, 140);
      ctx.fillStyle = P.dim; ctx.font = letraNota();
      ctx.fillText(ritmoPirueta(fuente, cg, id), xa, y + 18, 140);
      const gw = glifos.dibujar(cg.gl, xg, y + 4, 13, tt + i * 0.37, P.body, true);
      if (cg.espejo) { ctx.fillStyle = P.dim; ctx.font = letraNota(); ctx.fillText(T('ctrlEspejo'), xg + gw + 5, y + 12); }
      // (12/12) EL AVIONCITO haciendo la pirueta, a la derecha de la fila (render/piruetita.js)
      piruetita(id, xv - 16, y + 12, tt + i * 0.53, P.foam);
    }
    // las flechitas de que hay mas, arriba y abajo
    ctx.textAlign = 'center'; ctx.font = labelFont(8);
    const tl = 0.6 + 0.4 * Math.sin(tt * 4);
    if (sc > 0) { ctx.globalAlpha = tl; ctx.fillStyle = P.acento; ctx.fillText('▲', NW / 2, y0 + 2); ctx.globalAlpha = 1; }
    if (sc < pirScrollMax()) { ctx.globalAlpha = tl; ctx.fillStyle = P.acento; ctx.fillText('▼', NW / 2, y0 + PIR_VIS * PIR_RH + 6); ctx.globalAlpha = 1; }
    ctx.textAlign = 'left';
    yFin = y0 + PIR_VIS * PIR_RH + 11;
  } else {
    ctx.textAlign = 'left'; ctx.fillStyle = P.dim; ctx.font = labelFont(7);
    ctx.fillText(enMayus(T('ctrlColAccion')), xa, 78);
    ctx.textAlign = 'right'; ctx.fillText(enMayus(w.joy ? (padInfo.hotas ? 'HOTAS' : confElegible() ? T('optColPad') + ' · ' + T('mandoConf_' + padInfo.conf) + (previa ? ' · ' + T('confPrevia') : '') : T('optColPad')) : T(mandoPos() ? 'ctrlSwRaton' : 'optColKb')), xv, 78);
    const filas = cat.filas.filter(k => k !== 'MantBaja' || cfg.vert === 'reg');   // (22/12: bajar la potencia, solo con el REGULADOR)
    // 18 de alto por fila, salvo que no entren con las notas abajo: entonces se aprietan (MOVILIDAD tiene nueve)
    const rh = Math.min(18, Math.floor((NH - 34 - cat.notas.length * 11 - 6 - 96 + 11) / Math.max(1, filas.length)));
    filas.forEach((k, i) => {
      const y = 96 + i * rh;
      if (i % 2) { ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.025; ctx.fillRect(xa - 8, y - 11, xv - xa + 16, rh); ctx.globalAlpha = 1; }
      ctx.textAlign = 'left'; ctx.fillStyle = P.body; ctx.font = letraNombre();
      ctx.fillText(enMayus(T('ctrl' + k)), xa, y, xv - xa - 200);
      // (21/11, el autor: "en el menu de controles dibujar los sticks"): las teclas o el joystick DIBUJADOS
      // (render/glifos.js) — uno solo, el que elige el switch de arriba —, alineados a la derecha
      if (w.joy) mandoDibujado(padTxt(T('ctrl' + k + 'P')), true, xv, y);
      else mandoDibujado(T('ctrl' + k + 'K'), false, xv, y);
    });
    yFin = 96 + filas.length * rh;
  }
  // LAS ACLARACIONES de la categoria, apagadas: se leen, no se tocan
  ctx.textAlign = 'left'; ctx.fillStyle = P.dim; ctx.font = letraNota(); ctx.globalAlpha = 0.8;
  cat.notas.forEach((n, i) => ctx.fillText('· ' + (w.joy && mandoMio() ? padTxt(mioTexto(T(n))) : T(n)), xa, Math.min(NH - 34, yFin + 4) + i * 11));
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.fillStyle = '#b4c0c5'; ctx.font = labelFont(7);
  ctx.fillText(pie(w.foco === 'switch' ? 'ctrlHintSw' : w.foco === 'conf' && conf ? (suya ? 'ctrlHintConfMia' : previa ? 'ctrlHintConf' : 'ctrlHintConfEnUso') : conf ? 'ctrlHintDisp' : cat.piruetas ? 'ctrlHintPir' : 'ctrlHint'), NW / 2, NH - 10);
  ctx.textAlign = 'left';
}

/** EL SWITCH TECLADO ↔ JOYSTICK (21/11): grande, arriba a la derecha del titulo, con la perilla del lado elegido.
 *  Se mueve con ▲ ▼ (game.js `mandoCambiar`) y cambia TODO el juego, no solo esta pantalla. */
function switchMando(pos, foco) {
  // (24/12, el autor: "El teclado deberia ser SOLO TECLADO o mano izquierda teclado mano derecha mouse"): tres posiciones
  const w = 234, h = 20, x = NW - 40 - w, y = 20, m = w / 3;
  ctx.fillStyle = '#141c20'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#3a464c'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  // la perilla: el lado elegido encendido
  ctx.fillStyle = P.acento; ctx.globalAlpha = 0.9; ctx.fillRect(x + m * pos + 2, y + 2, m - 4, h - 4); ctx.globalAlpha = 1;
  ctx.font = letraPestania(); ctx.textAlign = 'center';
  ['ctrlSwTeclado', 'ctrlSwRaton', 'ctrlSwJoy'].forEach((k, i) => {
    ctx.fillStyle = i === pos ? '#0b1013' : P.dim; ctx.fillText(enMayus(i === 2 && padInfo.hotas ? 'HOTAS' : T(k)), x + m * (i + 0.5), y + 14, m - 8);
  });
  // ELEGIDO (con el cursor encima): el marco en acento, latiendo, y abajo como se cambia
  if (foco) {
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 160); ctx.strokeStyle = P.acento; ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3); ctx.globalAlpha = 1;
    ctx.fillStyle = P.acento; ctx.font = labelFont(6); ctx.fillText(T('ctrlSwCambia'), x + w / 2, y + h + 8);
  } else { ctx.fillStyle = P.dim; ctx.font = labelFont(6); ctx.globalAlpha = 0.8; ctx.fillText('▲', x + w / 2, y + h + 8); ctx.globalAlpha = 1; }
  ctx.textAlign = 'left';
}

/** LA CONFIGURACION (24/12, el autor: "tiene que estar cerca del joystick, llamando claramente la atencion porque es literalmente lo que esta siendo
 *  presentado en la pantalla"): arriba del dibujo, grande y todas a la vista. (24/12, despues: "cuando selecciono la configuracion no queda claro cual
 *  esta activa"): la que esta EN USO va llena y con su tilde; la que solo se esta mirando, en marco y dice VISTA PREVIA. Es texto y forma, no solo color. */
export const CONF_HIT = [];   // [{ x, y, w, h, id }] de cada una, para el clic
function selectorConf(foco, lista, mira, enUso, y) {
  const w = 118, h = 21, sep = 6, x0 = (NW - lista.length * w - (lista.length - 1) * sep) / 2, late = 0.6 + 0.4 * Math.sin(performance.now() / 160);
  ctx.textAlign = 'center';
  lista.forEach((c, i) => {
    const x = x0 + i * (w + sep), usa = c === enUso, ve = c === mira && !usa, tag = usa ? T('confEnUso') : ve ? T('confPrevia') : '';
    CONF_HIT.push({ x, y, w, h, id: c });
    ctx.fillStyle = usa ? P.acento : 'rgba(20,28,32,0.9)'; ctx.fillRect(x, y, w, h);
    if (!usa) { ctx.strokeStyle = ve ? P.acento : '#3a464c'; ctx.lineWidth = ve ? 1.6 : 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
    ctx.fillStyle = usa ? '#0b1013' : ve ? P.acento : P.body; ctx.font = labelFont(tag ? 10 : 12); ctx.fillText(enMayus(T('mandoConf_' + c)), x + w / 2, y + (tag ? 10.5 : 15), w - 10);
    if (!tag) return;
    ctx.font = labelFont(7); const tw = ctx.measureText(enMayus(tag)).width, xt = x + w / 2 + (usa ? 4.5 : 0); ctx.fillText(enMayus(tag), xt, y + 18.5);
    if (usa) { ctx.strokeStyle = '#0b1013'; ctx.lineWidth = 1.5; const q = xt - tw / 2 - 9; ctx.beginPath(); ctx.moveTo(q, y + 16); ctx.lineTo(q + 2, y + 18.2); ctx.lineTo(q + 6, y + 13.4); ctx.stroke(); }   // la tilde, dibujada
  });
  if (foco) {
    // las flechas de los costados y el subrayado de la que se mira
    ctx.fillStyle = P.acento; ctx.font = labelFont(10); ctx.globalAlpha = late; ctx.fillText('◄', x0 - 11, y + 14); ctx.fillText('►', NW - x0 + 11, y + 14);
    ctx.strokeStyle = P.acento; ctx.lineWidth = 1.4; ctx.strokeRect(x0 + lista.indexOf(mira) * (w + sep) - 2.5, y - 2.5, w + 5, h + 5); }
  ctx.globalAlpha = 1; ctx.lineWidth = 1; ctx.textAlign = 'left';
}

/** LA PANTALLA PERSONALIZADA (24/12, el autor: "una pantalla aparte EXCLUSIVA de esto, con un boton de GUARDAR y CANCELAR"): sin pestañas ni
 *  selector; los tres pasos, el joystick mas grande y los botones de abajo (render/mando.js pieMio). La maneja game.js (mioNav, mioEnter). */
function drawPersonalizada(b) {
  const m = b.m, joy = b === bMio;
  tituloFoto(joy ? 'mioTitulo' : 'tecTitulo', 37, NW - 92);
  pasosMio(b, joy);
  const k = 1.36; ctx.save(); ctx.translate((NW - W * k) / 2, 97 - 34 * k); ctx.scale(k, k);
  drawMando({ pad: joy, t: performance.now() / 1000, completo: true, edita: b });
  ctx.restore();
  ctx.textAlign = 'center'; ctx.fillStyle = '#b4c0c5'; ctx.font = labelFont(7); ctx.fillText(pie(m.graba ? (joy ? 'ctrlHintGraba' : 'ctrlHintGrabaTec') : m.mapa[m.sel] ? (joy ? 'ctrlHintMio' : 'ctrlHintTec') : 'ctrlHintBot'), NW / 2, NH - 6); ctx.textAlign = 'left';
}
/** ARMANDO MI CONFIGURACION (24/12, el autor: "veo la pantalla entera y no se entiende como se usa"): LOS TRES PASOS, en el lugar del selector y con
 *  el de ahora encendido — elegir la accion, activarla, apretar los botones —, con lo elegido y lo apretado escrito adentro. Al soltar, como quedo. */
function pasosMio(b, joy) {
  const m = b.m, faltan = b.faltan(), nom = a => enMayus(T((joy ? 'mio_' : 'tec_') + a)), dibuja = c => joy ? glifos.glifosDe(padTexto(nombreCombo(c)), true) : glifos.glifosDe(nombreTec(c[0]), false);
  const av = (!m.graba || (m.aviso && m.aviso.fija)) && m.aviso && (m.aviso.otra || m.aviso.faltan || performance.now() - m.aviso.t < 2600) ? m.aviso : !m.graba && !m.mapa[m.sel] && faltan.length ? { faltan } : null;
  const x0 = 46, y = 54, h = 33, sep = 7, w = (NW - 2 * x0 - 2 * sep) / 3, late = 0.65 + 0.35 * Math.sin(performance.now() / 160), enBoton = !m.mapa[m.sel], hoy = m.graba ? 2 : enBoton ? -1 : 0;
  ctx.textAlign = 'center';
  if (av) {
    const c = m.mapa[av.ac], xm = NW / 2, tot = NW - 2 * x0;
    if (av.faltan) {   // con una accion sin boton no se puede guardar
      ctx.fillStyle = '#2a1210'; ctx.fillRect(x0, y, tot, h); ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = 1.4; ctx.strokeRect(x0, y, tot, h);
      ctx.fillStyle = '#ff6a5a'; ctx.font = labelFont(10); ctx.fillText(T('mioFaltan', { a: av.faltan.map(nom).join(' · ') }), xm, y + 14, tot - 16); ctx.fillStyle = P.ink; ctx.font = labelFont(8); ctx.fillText(T('mioFaltanIgual'), xm, y + 27, tot - 16); ctx.textAlign = 'left'; return;
    }
    ctx.fillStyle = P.acento; ctx.fillRect(x0, y, tot, h); ctx.fillStyle = '#0b1013'; ctx.font = labelFont(11);
    const t1 = av.deshizo ? T('mioDeshizo') : av.reinicio ? T('mioReinicio') : av.fija ? T('tecFija') : av.cancela ? T('mioIgual') : T('mioListo', { a: nom(av.ac) }), gl = c && c.length && !av.cancela ? dibuja(c) : [], g = gl.length ? glifos.medir(gl, 13) + 8 : 0;
    const wt = Math.min(tot - 20 - g, ctx.measureText(t1).width), y1 = av.otra ? y + 14 : y + 20.5, xi = xm - (wt + g) / 2;
    ctx.textAlign = 'left'; ctx.fillText(t1, xi, y1, wt); if (g) glifos.dibujar(gl, xi + wt + 8, y1 - 10.5, 13, 0, '#0b1013'); ctx.textAlign = 'center'; ctx.fillStyle = '#0b1013';
    if (av.otra) { const o = m.mapa[av.otra]; ctx.font = labelFont(8); ctx.fillText(T(o.length ? 'mioPaso' : 'mioSin', { a: nom(av.otra), b: joy ? padTexto(nombreCombo(o)) : nombreTec(o[0]) }), xm, y + 27.5, tot - 16); }
    ctx.textAlign = 'left'; return;
  }
  if (enBoton && b.cambio()) {   // parado en los botones de abajo, con algo cambiado
    ctx.fillStyle = '#2a2410'; ctx.fillRect(x0, y, NW - 2 * x0, h); ctx.strokeStyle = P.acento; ctx.lineWidth = 1.4; ctx.strokeRect(x0, y, NW - 2 * x0, h);
    ctx.fillStyle = P.acento; ctx.font = labelFont(11); ctx.fillText(T('mioSinGuardar'), NW / 2, y + 20.5, NW - 2 * x0 - 16); ctx.textAlign = 'left'; return;
  }
  for (let k = 0; k < 3; k++) {
    const x = x0 + k * (w + sep), xm = x + w / 2, on = k === hoy;
    ctx.fillStyle = on ? '#2a2410' : 'rgba(14,20,24,0.92)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? P.acento : '#3a464c'; ctx.lineWidth = on ? 1.4 : 1; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = on ? P.acento : P.body; ctx.font = labelFont(8); ctx.fillText((k + 1) + ' · ' + T(k === 2 && !joy ? 'tecPaso3' : 'mioPaso' + (k + 1)), xm, y + 11, w - 8);
    if (k === 0) { ctx.fillStyle = on ? P.ink : P.body; ctx.font = labelFont(9); ctx.fillText(enBoton ? '—' : nom(m.sel), xm, y + 25, w - 10); }
    else {
      const gl = k === 1 ? glifos.glifosDe(padActivo() && padInfo.conectado ? padTexto('✕') : 'ENTER', padActivo() && padInfo.conectado) : m.vivos.length ? dibuja(m.vivos) : null;
      if (gl) { ctx.globalAlpha = on || k === 1 ? 1 : 0.5; const g = glifos.medir(gl, 14); glifos.dibujar(gl, xm - g / 2, y + 15, 14); ctx.globalAlpha = 1; ctx.textAlign = 'center'; }
      else { ctx.globalAlpha = on ? late : 0.8; ctx.fillStyle = on ? P.ink : P.dim; ctx.font = labelFont(on ? 9 : 8); ctx.fillText(T(!joy ? 'tecHasta' : on && !padInfo.conectado ? 'mioConecta' : 'mioHasta'), xm, y + 25, w - 10); ctx.globalAlpha = 1; }
    }
    if (k) { ctx.fillStyle = P.dim; ctx.font = labelFont(7); ctx.fillText('►', x - sep / 2, y + h / 2 + 2.5); }
  }
  ctx.textAlign = 'left';
}
/** Con MI CONFIGURACION elegida: el boton que la abre para armarla, abajo a la derecha del joystick. */
function botonArmar({ m }, joy, texto) {
  const ok = m.aviso && m.aviso.guardado && performance.now() - m.aviso.t < 2000, pad = joy && padInfo.conectado;
  const gl = glifos.glifosDe(pad ? padTexto('✕') : 'ENTER', pad), g = glifos.medir(gl, 13), t = ok ? T('mioGuardada') : enMayus(T(texto)), y = 224, h = 20;
  ctx.font = labelFont(10); const wt = ctx.measureText(t).width, w = g + wt + 22, x = NW - 46 - w;
  ctx.fillStyle = ok ? P.acento : '#2a2410'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = P.acento; ctx.lineWidth = 1.4; ctx.strokeRect(x, y, w, h);
  if (ok) { ctx.textAlign = 'center'; ctx.fillStyle = '#0b1013'; ctx.fillText(t, x + w / 2, y + 14); ctx.textAlign = 'left'; return; }
  glifos.dibujar(gl, x + 7, y + 3.5, 13); ctx.textAlign = 'left'; ctx.fillStyle = P.acento; ctx.font = labelFont(10); ctx.fillText(t, x + g + 14, y + 14);
}

// LA LISTA DE PIRUETAS: cuantas entran a la vista y el alto de cada una (game.js topea el scroll con pirScrollMax)
const PIR_VIS = 7, PIR_RH = 22;
export const pirScrollMax = () => Math.max(0, Object.keys(MOVES).length - PIR_VIS);
/** COMO SE HACE una pirueta, en palabras cortas (debajo de su nombre en CONTROLES → PIRUETAS). */
const comboPara = (id, joy, padTxt) => { const s = comboDe(id, joy, cfg.vert === 'reg', padInfo.hotas); return joy ? padTxt(mioTexto(s)) : s; };
function ritmoPirueta(fuente, cg, id) {
  // (de la PRIMERA forma: si hay otra, se ve dibujada al lado, despues de la «o»)
  const s = String(fuente || '').split('·')[0], partes = [], c1 = cg.uno || cg;
  if (/mirar/.test(s)) partes.push(T(/mirar ↓/.test(s) ? 'ritMirarSuelta' : 'ritMirar'));   // (↓ es la mira de la bomba: los toques valen al soltarla)
  if (/\+/.test(s)) partes.push(T('ritJuntas'));
  const toques = c1.gl.filter((g, i) => (g.k === 'tecla' || g.k === 'stick') && !g.hold && !(i === 0 && s[0] === '[')).length;   // (el freno no es un toque)
  if (toques > 1 && !/\+/.test(s)) partes.push(T('ritRapidos', { n: toques }));
  if (CUALQUIER_MANO.includes(id)) partes.push(T('ritCualquiera'));
  if (cg.cond) partes.push(txDato(cg.cond));
  return partes.join(' · ') || T('ritToque');
}

/** Un mando dibujado (teclas, stick, botones) con su borde derecho en `xr` y la linea de base del texto en `y`. */
function mandoDibujado(texto, pad, xr, y) {
  const g = glifos.glifosDe(texto, pad), h = 14, w = glifos.medir(g, h);
  glifos.dibujar(g, Math.round(xr - w), y - 11, h, performance.now() / 1000, P.body, true);
}

// ---------- MENU DE PAUSA (overlay sobre la partida congelada) ----------
// El mundo quedo dibujado DEBAJO tal cual estaba (frame() saltea update, ver game.js): esto es
// un velo + el menu, en coordenadas nativas. `w.t` es pauseT — run.t esta congelado y los
// parpadeos tienen que seguir latiendo.
// EL BANCO DEL PICHON (estado 'upgrade'): entre mision y mision de campaña se elige UNA de
// las dos mejoras ofrecidas. Con `libreta` (el Pichon ya murio, M8+) cambian titulo y ritual:
// las mejoras salen de su libreta de bocetos y las construye el Turco solo.
export function drawUpgrade(w) {
  panel();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.acento; ctx.font = titleFont(24);
  ctx.fillText(T(w.libreta ? 'upgTitleLib' : 'upgTitle'), NW / 2, 42);
  // el ritual de la dupla, en voz baja (es el termometro del cariño del Turco)
  ctx.fillStyle = P.dim; ctx.font = descFont(11);
  ctx.fillText(T(w.libreta ? 'upgRitualLib' : 'upgRitual'), NW / 2, 62);
  ctx.fillStyle = P.body; ctx.font = labelFont(12);
  // EL SUBTITULO CAMBIA CON LA CANTIDAD DE CARTAS. Con una sola no hay nada que elegir — el
  // Pichon te la pasa — y decir "ELEGI UNA MEJORA" arriba de una carta unica es pedirle al jugador
  // que busque la segunda opcion que no existe. Es la primera pantalla de banco de la campaña
  // (epilogo de m2) y ahi lo que tiene que entender es QUE ES esto, no que decida.
  ctx.fillText(T(w.offer.length > 1 ? 'upgSub' : 'upgSub1'), NW / 2, 86);
  // dos tarjetas apiladas: nombre + que hace + el combo + la voz del guion
  const x = 52, wCard = NW - 104, hCard = 50, y0 = 100;
  for (let i = 0; i < w.offer.length; i++) {
    const u = txCarta(w.offer[i]), y = y0 + i * (hCard + 10), on = i === w.sel;
    ctx.globalAlpha = on ? 0.16 : 0.06; ctx.fillStyle = on ? P.acento : P.body;
    ctx.fillRect(x, y, wCard, hCard); ctx.globalAlpha = 1;
    ctx.strokeStyle = on ? P.acento : '#3a464c'; ctx.strokeRect(x + 0.5, y + 0.5, wCard, hCard);
    if (on) {
      ctx.fillStyle = P.acento; ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left'; ctx.fillText('>', x - 16, y + 28);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = on ? P.acento : P.body; ctx.font = letraNombre();
    ctx.fillText(nombreMenu(u.name), x + 12, y + 13);
    ctx.fillStyle = P.body; ctx.font = letraDetalle();
    ctx.fillText(descPlano(u.desc, txDato), x + 12, y + 23);
    ctx.fillStyle = P.dim; ctx.font = letraDetalle();
    // las CHAFITAS no son un combo: se sueltan con su tecla
    ctx.fillText(u.tecla ? T('upgTecla') + ' ' + u.teclaTxt : T('upgCombo') + ' ' + u.seq, x + 12, y + 33);
    ctx.fillText('"' + u.quote + '"', x + 12, y + 43);
    ctx.textAlign = 'center';
  }
  if (Math.sin(w.t * 4) > -0.3) {
    ctx.fillStyle = P.dim; ctx.font = descFont(11); ctx.textAlign = 'center';
    // con UNA sola carta el pie no puede seguir diciendo "flechas: elegir": no hay segunda opcion
    // y el jugador la busca. Es la pantalla del epilogo de m2, que es la primera vez que ve esto.
    ctx.fillText(pie(w.offer.length > 1 ? 'modeHint' : 'upgHint1'), NW / 2, NH - 14);
  }
}

// EL BANCO DE LOS MODOS SUELTOS (estado 'banco', data/banco_suelto.js): la corrida en pausa y cartas
// VERTICALES para elegir UNA (18/10, el autor: "cartas verticales que se muevan de derecha a izquierda al
// seleccionar y si presiono abajo se puede scrollear y leer la descripcion — EXPLICAR Y QUE SE APRENDA").
// Un carrusel: la elegida al medio y grande, las otras a los costados; `w.vista` es la posicion que se
// desliza (game.js la acerca a `sel`). La cara: el dibujo horneado en Blender (assets/hud/cartas.png,
// data/iconos_cartas.js), el nombre, la linea corta y la tecla. Bajando (`w.leer`, px) se lee lo de
// data/cartas_lee.js: el DATO, QUE HACE y EN 1982. Al final del carrusel, si la hay, la ROTA: lo que tu
// avion no puede llevar, en gris y con el motivo — se ve y se lee, no se elige (PLAN_ROGUELIKE §2.6).
// EL INGLES DE LAS CARTAS Y DEL ALBUM (29/11): el dato viene en castellano (o { es, en }, o en trozos) y se traduce AL
// DIBUJAR con tx() (core/i18n.js; el diccionario, data/en/cartas.js), asi el idioma cambia en vivo desde OPCIONES.
// `tecla` queda cruda (la busca TECLA_CTRL); la que se lee es `teclaTxt`.
const txTexto = v => { const r = txDato(v); return Array.isArray(r) ? r.join('') : (r == null ? '' : r); };
const txCarta = u => u && ({ ...u, name: txTexto(u.name), desc: txTexto(u.desc), quote: txDato(u.quote), motivo: txDato(u.motivo), seq: txDato(u.seq), teclaTxt: txDato(u.tecla) });
const txLee = L => L && ({ ...L, que: txTexto(L.que), dato: txTexto(L.dato), historia: txTexto(L.historia) });
const GRUPO_COL = { armas: '#e8a34a', defensa: '#7fc8a0', alcance: '#6fb3e0', poderes: '#c79be8', piruetas: '#e0d070', taller: '#d08a6a', inteligencia: '#9fc0d8', fauna: '#8fd6c0' };   // (fauna, 5/12: el album)
// los mismos grupos en TINTA, para el papel (19/12)
const GRUPO_TINTA = { armas: '#9a5a14', defensa: '#3f6b4a', alcance: '#2f5f86', poderes: '#6a4a86', piruetas: '#7d6a1c', taller: '#8a4630', inteligencia: '#44606f', fauna: '#3f706a' };
const CARTAS_IMG = new Image();

// LA CHANCHA EN LAS CARTAS ES LA GOTA DE NAFTA VERDE (23/11, el autor): la misma gotita del tablero (render/hud.js
// chanchaGota), en vez del Hercules horneado de la hoja. `x, y, lado`: el cuadro donde iria el dibujo
const VERDE_CHANCHA = '#7fe08d';
function gotaChancha(x, y, lado) {
  const cx = x + lado / 2, cy = y + lado / 2, k = lado / 7;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.fillStyle = VERDE_CHANCHA; ctx.beginPath();
  ctx.moveTo(0, -2.2);
  ctx.quadraticCurveTo(1.6, -0.1, 1.3, 0.8);
  ctx.arc(0, 0.6, 1.3, 0.15, Math.PI - 0.15);
  ctx.quadraticCurveTo(-1.6, -0.1, 0, -2.2);
  ctx.fill();
  // un brillo chico arriba a la izquierda, para que se lea liquido a este tamaño
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(-0.55, 0.35, 0.32, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
/** El dibujo de la carta `c` en el cuadro (x, y, lado), de la hoja horneada (la Chancha: el BIDON verde, horneado en
 *  Blender — tools/blender/modelos_cartas.py carta_bidon). */
function dibujoCarta(c, x, y, lado) {
  const { sx, sy, l } = cuadroIcono(iconoDe(c));
  if (!(CARTAS_IMG.complete && CARTAS_IMG.naturalWidth)) return;
  ctx.drawImage(CARTAS_IMG, sx, sy, l, l, x, y, lado, lado);
}
CARTAS_IMG.src = '../assets/hud/cartas.png';
const CW = 150, CH = 204, C_PAD = 8;
// EL TEXTO DE LAS CARTAS en una letra de LECTURA (18/10, el autor: "una fuente mas clara de leer"): la del
// menu (EmbolismSpark) es de pincel y a este tamaño se empasta. Josefin Sans viene empaquetada (styles.css).
const cartaFont = () => uiFont('JosefinSans', 10, '');
const cartaFontChica = () => uiFont('JosefinSans', 8, '');
const cartaFontDialogo = () => uiFont('JosefinSans', 6.5, '');   // la frase del pie (22/11, el autor: "letras mas chicas")
const DLG_FILA = 7.5;
/** Las lineas de `txt` que entran en `maxW` con la fuente ACTUAL (como wrapText, pero sin dibujar). */
/** LA LETRA QUE ENTRA (13/12, el autor via MARKETING: "ITB - INSTALACIÓN DE TIRO BERRETA" entera): el tamaño `base` si
 *  el texto entra en `ancho`; si no, se achica de a medio punto hasta `min` — sin aplastarlo de costado. Los nombres que
 *  ya entraban quedan exactamente igual. Deja puesta la letra elegida. */
function letraQueEntra(txt, fuente, base, min, ancho) {
  let t = base;
  ctx.font = fuente(t);
  while (t > min && ctx.measureText(txt).width > ancho) ctx.font = fuente(t -= 0.5);
  return t;
}
function lineasDe(txt, maxW) {
  const out = []; let line = '';
  for (const w of String(txt || '').split(' ')) {
    const prueba = line ? line + ' ' + w : w;
    if (ctx.measureText(prueba).width > maxW && line) { out.push(line); line = w; } else line = prueba;
  }
  if (line) out.push(line);
  return out;
}
// EL COMO SE USA DE LA CARTA, DIBUJADO (22/11, el autor: "el TECLA tambien quitamos y ponemos lo que hoy estamos usando
// con CONTROLES", "mas iconos menos texto"): las teclas o los botones del joystick (render/glifos.js), del mismo texto de
// la tabla de CONTROLES. `tecla` de la carta → la fila de CONTROLES; las piruetas, su combo (data/moves.js).
const TECLA_CTRL = { 'X / ESPACIO': 'Gun', 'Z / L1': 'Msl', 'H / circulo': 'Chapitas', B: 'Tanques', J: 'Chancha', 4: 'Tempo', 5: 'Rasante', Y: 'Radar' };
let mandoCarta = { pad: false, padTxt: t => t };
function comoGlifos(u) {
  const { pad, padTxt } = mandoCarta;
  if (u.seq && COMBO[u.id]) return glifos.comboGlifos(comboPara(u.id, pad, padTxt), pad, cfg.aim).gl;
  return control(u.mando || TECLA_CTRL[u.tecla] || '');   // (24/12: el componente; `mando`: la accion, en la carta)
}
/** EL ICONO DEL GRUPO de la carta, centrado en (cx, cy), ~9 px (22/11): ARMAS una bala, DEFENSA un escudo, ALCANCE
 *  la cruz del SOPORTE, PODERES un rayo, PIRUETAS la vuelta, TALLER la llave, INTELIGENCIA un ojo. */
function iconoGrupo(g, cx, cy, col) {
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  if (g === 'armas') {            // la bala: punta ojival, el cuerpo y el culote
    ctx.moveTo(-1.8, 4); ctx.lineTo(-1.8, -1); ctx.quadraticCurveTo(-1.8, -4.5, 0, -5); ctx.quadraticCurveTo(1.8, -4.5, 1.8, -1);
    ctx.lineTo(1.8, 4); ctx.closePath(); ctx.fill(); ctx.fillRect(-2.4, 3.2, 4.8, 1.6);
  } else if (g === 'defensa') {   // el escudo
    ctx.moveTo(0, -4.8); ctx.lineTo(4, -3.2); ctx.lineTo(3.6, 1); ctx.quadraticCurveTo(2.6, 3.6, 0, 5);
    ctx.quadraticCurveTo(-2.6, 3.6, -3.6, 1); ctx.lineTo(-4, -3.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#10161a'; ctx.fillRect(-0.5, -3, 1, 6); ctx.fillRect(-2.4, -1, 4.8, 1);
  } else if (g === 'alcance') {   // SOPORTE: la cruz dentro del circulo
    ctx.arc(0, 0, 4.6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillRect(-0.9, -2.8, 1.8, 5.6); ctx.fillRect(-2.8, -0.9, 5.6, 1.8);
  } else if (g === 'poderes') {   // el rayo
    ctx.moveTo(1.2, -5); ctx.lineTo(-2.6, 0.6); ctx.lineTo(0, 0.6); ctx.lineTo(-1.2, 5); ctx.lineTo(2.6, -0.8); ctx.lineTo(0, -0.8); ctx.closePath(); ctx.fill();
  } else if (g === 'piruetas') {  // la vuelta
    ctx.arc(0, 0, 3.6, -0.3, Math.PI * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3.8, -2.6); ctx.lineTo(3.4, 0.6); ctx.lineTo(0.8, -0.8); ctx.closePath(); ctx.fill();
  } else if (g === 'taller') {    // la llave
    ctx.moveTo(-3.6, 3.6); ctx.lineTo(1, -1); ctx.stroke();
    ctx.beginPath(); ctx.arc(2, -2, 2.4, 0, Math.PI * 2); ctx.stroke();
  } else if (g === 'fauna') {     // FAUNA (5/12): la cola de la ballena en abanico
    ctx.moveTo(-0.9, 5); ctx.lineTo(-0.6, 0); ctx.quadraticCurveTo(-3.4, -1, -5, -4.2); ctx.quadraticCurveTo(-2.4, -3.2, 0, -1.6);
    ctx.quadraticCurveTo(2.4, -3.2, 5, -4.2); ctx.quadraticCurveTo(3.4, -1, 0.6, 0); ctx.lineTo(0.9, 5); ctx.closePath(); ctx.fill();
  } else {                        // INTELIGENCIA: el ojo
    ctx.moveTo(-4.8, 0); ctx.quadraticCurveTo(0, -4.4, 4.8, 0); ctx.quadraticCurveTo(0, 4.4, -4.8, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// LAS CARTAS COMO OBJETOS DE LA MESA (22/12, el autor: "demosle mas onda", y de las dos muestras eligio esta): el papel gastado, el
// nombre en la letra de las estampitas, el dibujo como una foto con sus cuatro esquineras, lo que hace a maquina, y al pie la caja de
// dialogo del vuelo con quien lo dice. DE UN USO: marco doble dorado y un sello de goma en la foto. Cada carta se hornea UNA vez (`horneada`).
const azarCarta = s => { let n = hashId(s) % 2147483645 + 1; const f = () => (n = (n * 16807) % 2147483647) / 2147483647; f(); f(); return f; };
const fEfecto = s => fuenteCruda('SpecialElite', s), fChica = s => fuenteCruda('JosefinSans', s);
const junto = s => String(s || '').replace(/(\d) (?=(?:s|m|km|kg|h|%)(?![\wáéíóúñ]))/g, '$1\u00a0');   // EL NUMERO CON SU UNIDAD: "30 s" no se parte
const mayusCarta = n => enMayus(nombreMenu(n));
const SELLOS_GOMA = new Map(), HORNEADAS = new Map();
/** HORNEAR lo que dibuja `fn` (en el contexto de siempre, caja w x h con `m` de aire): se dibuja en una esquina del lienzo, se copia
 *  y se repone lo que habia. Todo con drawImage: el lienzo del juego nunca se LEE (getImageData lo pasa a CPU para siempre). Hasta
 *  que cargan el dibujo, la cara y las letras no se guarda: devuelve null y se dibuja directo. */
function horneada(clave, w, h, m, lista, fn) {
  const key = clave + '|' + getLang(); let c = HORNEADAS.get(key);
  if (c) { HORNEADAS.delete(key); HORNEADAS.set(key, c); return c; }
  if (!lista || !document.fonts || document.fonts.status !== 'loaded') return null;
  const an = Math.min(ctx.canvas.width, Math.ceil((w + 2 * m) * SC)), al = Math.min(ctx.canvas.height, Math.ceil((h + 2 * m) * SC)), nuevo = () => { const o = document.createElement('canvas'); o.width = an; o.height = al; return o; };
  const antes = nuevo(); antes.getContext('2d').drawImage(ctx.canvas, 0, 0, an, al, 0, 0, an, al); c = nuevo();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, an, al);
  ctx.setTransform(SC, 0, 0, SC, m * SC, m * SC); fn(); ctx.restore();
  c.getContext('2d').drawImage(ctx.canvas, 0, 0, an, al, 0, 0, an, al);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.clearRect(0, 0, an, al); ctx.drawImage(antes, 0, 0); ctx.restore();
  HORNEADAS.set(key, c); if (HORNEADAS.size > 90) HORNEADAS.delete(HORNEADAS.keys().next().value);
  return c;
}
const dibujosListos = u => CARTAS_IMG.complete && CARTAS_IMG.naturalWidth > 0 && (!u.quote || !caraDe(u.id) || !!retrato(caraDe(u.id)));
/** Un sello de goma: marco doble y letra, con la tinta comida (fijo por texto y semilla). Centrado en (cx, cy). */
function selloGoma(txt, cx, cy, tam, ang, col, sem, max = 999, fondo = null) {
  const E = 8, key = [txt, tam, col, sem, max, fondo].join('|'); let c = SELLOS_GOMA.get(key);
  if (!c) {
    c = document.createElement('canvas'); let g = c.getContext('2d'); g.font = filaFont(tam); g.letterSpacing = tam * 0.1 + 'px';
    const tw = Math.min(max - 8, g.measureText(txt).width), w = tw + 8, h = tam * 1.05 + 5;
    c.width = (w + 4) * E; c.height = (h + 4) * E; g = c.getContext('2d'); g.scale(E, E); g.translate(2, 2);
    if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, w, h); }
    const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; const q = c2.getContext('2d'); q.scale(E, E); q.translate(2, 2);
    q.strokeStyle = q.fillStyle = col; q.lineWidth = 1.1; q.strokeRect(0.6, 0.6, w - 1.2, h - 1.2); q.lineWidth = 0.4; q.strokeRect(2, 2, w - 4, h - 4);
    q.font = filaFont(tam); q.letterSpacing = tam * 0.1 + 'px'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, w / 2 + tam * 0.05, h / 2 + tam * 0.04, tw);
    const r = azarCarta('sello' + sem); q.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < w * 5; i++) { q.globalAlpha = 0.35 + r() * 0.5; q.beginPath(); q.arc(r() * w, r() * h, 0.1 + r() * 0.35, 0, 6.3); q.fill(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c2, 0, 0); c.w = w + 4; c.h = h + 4; SELLOS_GOMA.set(key, c);
  }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
  return c;
}

function vejez(id, w, h, f) {
  const r = azarCarta('v' + id); ctx.save(); ctx.beginPath(); ctx.rect(0.5, 0.5, w - 1, h - 1); ctx.clip();
  ctx.fillStyle = `rgba(150, 105, 40, ${0.05 + 0.07 * f + r() * 0.05})`; ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.72); g.addColorStop(0, 'rgba(110,75,25,0)'); g.addColorStop(1, `rgba(110,75,25,${0.12 + 0.16 * f})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2 + 4 * f; i++) { const x = r() * w, y = r() * h, q = 5 + r() * 15, m = ctx.createRadialGradient(x, y, 0, x, y, q); m.addColorStop(0, `rgba(120,80,30,${0.07 + 0.07 * f})`); m.addColorStop(0.8, `rgba(120,80,30,${0.05 + 0.05 * f})`); m.addColorStop(1, 'rgba(120,80,30,0)'); ctx.fillStyle = m; ctx.fillRect(x - q, y - q, q * 2, q * 2); }
  if (f > 0.6 && r() < 0.75) {   // el aro de la taza de mate cocido, asomando por un costado
    const x = r() < 0.5 ? -4 + r() * 14 : w + 4 - r() * 14, y = h * (0.5 + r() * 0.35), q = 21 + r() * 5;
    ctx.strokeStyle = 'rgba(105,62,20,0.26)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, q, r() * 6, r() * 6 + 5.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(105,62,20,0.16)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, y, q - 2, 0, 6.3); ctx.stroke();
  }
  // el canto gastado: pelusa clara en los bordes y las esquinas
  for (let i = 0; i < 26 + 50 * f; i++) { const e = Math.floor(r() * 4), a = r() < 0.5 ? r() * 0.16 : r() < 0.5 ? 1 - r() * 0.16 : r(), d = r() * r() * 2.6;
    ctx.fillStyle = r() < 0.6 ? 'rgba(250,244,228,0.75)' : 'rgba(110,80,40,0.35)'; const px0 = e % 2 ? (e === 1 ? w - d : d) : a * w, py0 = e % 2 ? a * h : e ? h - d : d; ctx.fillRect(px0, py0, 0.5 + r() * 1.4, 0.5 + r() * 0.8); }
  ctx.restore();
}

function fotoCarta(u, cx, cy, w, h, ang, pie, col, gris) {
  const B = 3.2; ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(0.6, 0.8, w + 0.8, h + 0.8); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0.4, 0.4, w + 0.4, h + 0.5);
  ctx.fillStyle = '#f3ecd9'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(90,70,40,0.35)'; ctx.lineWidth = 0.4; ctx.strokeRect(0, 0, w, h);
  const iw = w - 2 * B, ih = h - B - Math.max(B, pie); ctx.save(); ctx.beginPath(); ctx.rect(B, B, iw, ih); ctx.clip();
  ctx.fillStyle = '#4b5a62'; ctx.fillRect(B, B, iw, ih); ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.fillRect(B, B, iw, ih); ctx.globalAlpha = 0.25; ctx.fillStyle = '#12181b'; ctx.fillRect(B, B + ih * 0.66, iw, ih); ctx.globalAlpha = 1;
  const lado = iconoEscena(iconoDe(u)) ? Math.max(iw, ih) : Math.min(iw, ih * 1.06); if (gris) { ctx.filter = 'grayscale(1) brightness(1.1)'; ctx.globalAlpha = 0.75; }
  dibujoCarta(u, Math.round(B + iw / 2 - lado / 2), Math.round(B + ih / 2 - lado / 2), lado); ctx.filter = 'none'; ctx.globalAlpha = 1;
  // la copia: apenas virada, un brillo en diagonal, y rayitas
  ctx.fillStyle = 'rgba(190,140,60,0.07)'; ctx.fillRect(B, B, iw, ih);
  const g = ctx.createLinearGradient(B, B, B + iw, B + ih); g.addColorStop(0.2, 'rgba(255,255,255,0)'); g.addColorStop(0.36, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(B, B, iw, ih);
  ctx.restore();
  ctx.fillStyle = '#2f2a24'; const e = 7;   // las cuatro esquineras
   for (const [a, b, sx, sy] of [[-1, -1, 1, 1], [w + 1, -1, -1, 1], [w + 1, h + 1, -1, -1], [-1, h + 1, 1, -1]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + sx * e, b); ctx.lineTo(a, b + sy * e); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

function filaMixta(r, cy, col, gris) { 
  const LUGAR = 8, IK = 1.6, borde = p => p.ico === 'chancha' ? { izq: 0, der: 0 } : bordeIcono(p.ico), aI = p => Math.max(LUGAR, borde(p).izq * IK + 3.2), aD = p => Math.max(LUGAR, borde(p).der * IK + 1.6);
  const w = r.reduce((a, p) => a + (p.ico ? aI(p) + aD(p) : ctx.measureText(p.t).width), 0), k2 = Math.min(1, (CW - 2 * C_PAD - 4) / w);
  ctx.save(); ctx.translate(CW / 2, cy); ctx.scale(k2, k2); let x0 = -w / 2; ctx.textAlign = 'left'; ctx.fillStyle = col;
  for (const p of r) { if (p.ico) { x0 += aI(p); ctx.save(); ctx.translate(x0, 0); ctx.scale(IK, IK); if (gris) ctx.filter = 'grayscale(1)'; if (p.ico === 'chancha') gotaChancha(-4, -4.5, 8); else iconoEn(0, 0, p.ico, p.ico === 'escudo' ? '#a8741a' : UI.tinta); ctx.restore(); x0 += aD(p); } else { ctx.fillText(p.t, x0, 3.5); x0 += ctx.measureText(p.t).width; } }
  ctx.restore();
}

function nombreEn(txt, ancho, base, min) {
  let t = base; const mide = () => { ctx.font = filaFont(t); ctx.letterSpacing = (t * 0.09).toFixed(2) + 'px'; return ctx.measureText(txt).width; };
  while (t > min && mide() > ancho) t -= 0.25;
  if (mide() <= ancho) { ctx.letterSpacing = '0px'; return { lin: [txt], t }; }
  t = base - 1; mide(); let lin = lineasDe(txt, ancho); while ((lin.length > 2 || lin.some(l => ctx.measureText(l).width > ancho)) && t > 4.5) { t -= 0.25; mide(); lin = lineasDe(txt, ancho); } ctx.letterSpacing = '0px'; return { lin, t };
}
/** Una carta en (x, y) = su esquina, a escala `k`. `on` = la elegida; `rota` = el sello que la cruza (NO SE PUEDE, USADA) o nada. */
function drawCartaBanco(u, x, y, k, on, t, rota) {
  const c = txCarta(u), no = !!rota && rota !== T('cartas_usada'), gl = comoGlifos(c), M = 6, { yGl, img } = caraCarta(c, on, rota, no, gl, M);
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(k, k);
  if (img) ctx.drawImage(img, -M, -M, img.width / SC, img.height / SC); else pintaCarta(c, on, rota, no, gl);
  // las teclas o los botones, vivos: se aprietan solos
  if (gl && gl.length) { const g0 = glifos.medir(gl, 10, UI.tinta), hG = Math.min(10, 10 * (CW - 18) / g0), gw = g0 * hG / 10; glifos.dibujar(gl, Math.round(CW / 2 - gw / 2), yGl + (10 - hG) / 2, hG, t, no ? '#8f846c' : UI.tinta, true); }
  ctx.restore();
}
const ALTOS = new Map();   // donde caen las teclas de cada carta horneada
function caraCarta(c, on, rota, no, gl, M) {
  const clave = ['carta', c.id, on ? 1 : 0, rota || '', c.motivo || '', gl && gl.length ? 1 : 0].join('|'); let yGl = ALTOS.get(clave + getLang());
  const img = horneada(clave, CW, CH, M, dibujosListos(c), () => { yGl = pintaCarta(c, on, rota, no, gl); ALTOS.set(clave + getLang(), yGl); });
  if (yGl == null) { ctx.save(); ctx.globalAlpha = 0; yGl = pintaCarta(c, on, rota, no, gl); ctx.restore(); }
  return { img, yGl };
}
/** LA CARTA ENTERA (menos las teclas), en (0, 0). Devuelve la altura a la que van las teclas. */
const GRIS = 'gris';   // `rota` = GRIS: apagada, sin sello encima (LA TIENDA, 25/12: la que no te alcanza)
function pintaCarta(u, on, rota, no, gl) {
  const nom = mayusCarta(u.name), uno = u.uso && !rota, r = azarCarta(u.id), oro = '#c8912c', col = no ? '#857b66' : (GRUPO_TINTA[u.grupo] || UI.tintaBaja), tinta0 = no ? '#8f846c' : UI.tinta;
  ctx.save();
  hojaPegada(0, 0, CW, CH, { id: 'carta' + u.id, cintas: [], dobla: true });
  vejez(u.id, CW, CH, 0.35);
  // EL MARCO: doble y dorado solo en las de un uso (13/12, el autor: "no se entiende que es de un uso")
  if (uno) { ctx.strokeStyle = oro; ctx.lineWidth = 2; ctx.strokeRect(2, 2, CW - 4, CH - 4); ctx.lineWidth = 0.9; ctx.strokeRect(5, 5, CW - 10, CH - 10); }
  else { ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha *= on ? 0.75 : 0.45; ctx.lineWidth = 0.8; if (no) ctx.setLineDash([3, 3]); ctx.strokeRect(4, 4, CW - 8, CH - 8); ctx.restore(); }
  // LA CABECERA: la tinta del grupo, gastada, con su icono y el nombre
  const x0 = uno ? 7 : 5, n = nombreEn(nom, CW - 2 * x0 - 21, 10, 7), alto = n.lin.length > 1 ? 24 : 17;
  ctx.fillStyle = col; ctx.fillRect(x0, x0, CW - 2 * x0, alto);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = 'rgba(233,223,200,' + (0.12 + r() * 0.25) + ')'; ctx.fillRect(x0 + r() * (CW - 2 * x0 - 1), x0 + r() * (alto - 0.6), 0.4 + r(), 0.4); }
  iconoGrupo(u.grupo || 'armas', x0 + 9, x0 + alto / 2, UI.papel);
  const tx = x0 + 18; ctx.font = filaFont(n.t); ctx.letterSpacing = (n.t * 0.09).toFixed(2) + 'px'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = UI.papel;
  n.lin.forEach((l, i) => ctx.fillText(l, tx, x0 + alto / 2 + 0.6 + (i - (n.lin.length - 1) / 2) * (n.t + 1.2), CW - x0 - tx - 2)); ctx.letterSpacing = '0px'; ctx.textBaseline = 'alphabetic';
  // lo de abajo, medido de abajo para arriba. Lo que va antes del primer punto es el TITULAR, a maquina; el resto, en letra chica
  // (22/11, el autor: "debajo la descripcion con texto mas chico, y debajo las teclas")
  const dd = junto(u.desc).replace(/\.$/, ''), pto = dd.indexOf('. '), cab = pto > 0 ? dd.slice(0, pto) : dd, resto = pto > 0 ? dd.slice(pto + 2) : '', anc = CW - 22, mix = /\{\w+\}/.test(cab);
  let fe = 10.5; ctx.font = fEfecto(fe); let lin = mix ? null : lineasDe(cab, anc); if (lin && lin.length > 1) { ctx.font = fEfecto(fe = 9.5); lin = lineasDe(cab, anc); for (let w = anc - 4, l; w > 50 && (l = lineasDe(cab, w)).length === lin.length && !l.some(q => ctx.measureText(q).width > anc); w -= 4) lin = l; }   // (parejos: ningun "6 s" solo abajo)
  ctx.font = fChica(9); const chi = resto ? lineasDe(resto, anc) : [], mot = no && u.motivo ? lineasDe(junto(u.motivo), anc) : [];
  ctx.font = '5.4px monospace'; const cara = caraDe(u.id), CP = 25, bx = 9, bw = CW - 18, q = u.quote ? lineasDe(junto(u.quote), bw - CP - 13) : [], FQ = 7.4;
  const bh = q.length ? Math.max(CP + 5, q.length * FQ + 7) : 0, by = CH - 9 - bh, hTxt = (mix ? 14 : lin.length * (fe + 1.5) + 2) + (chi.length + mot.length) * 10 + (gl && gl.length ? 14 : 0);
  // LA FOTO, con lo que quede
  let yy = x0 + alto + 4; const yT = by - hTxt - 4, fh = yT - yy - 2, ang = (r() < 0.5 ? -1 : 1) * (0.004 + r() * 0.006);
  fotoCarta(u, CW / 2, yy + fh / 2, 126, fh, ang, 0, col, no);
  // DE UN USO (22/12, el autor, despues de probar una calco, un sticker y el sello grande: "si vas a usar el blanco ponelo chico en la zona
  // donde estaba el sticker anterior"): el sello de goma sobre su papel, chico, abajo al medio de la foto
  if (uno) selloGoma(enMayus(T('banco_uso')), CW / 2, yy + fh - 9.5, 9, -0.05, '#b02a1a', u.id, 110, 'rgba(246,240,224,0.96)');
  if (rota && rota !== GRIS) selloGoma(enMayus(rota), CW / 2, yy + fh / 2, 15, -0.26, '#b02a1a', u.id, 126, 'rgba(240,230,206,0.8)');
  // LO QUE HACE
  yy = yT + 2; ctx.textAlign = 'center'; ctx.fillStyle = tinta0; ctx.font = fEfecto(fe);
  if (mix) { filaMixta(descTrozos(cab), yy + 6.5, tinta0, no); yy += 14; } else { for (const l of lin) { ctx.fillText(l, CW / 2, yy + fe - 0.5); yy += fe + 1.5; } yy += 2; }
  ctx.textAlign = 'center'; ctx.font = fChica(9); ctx.fillStyle = no ? '#9a907a' : '#54493a'; for (const l of chi) { ctx.fillText(l, CW / 2, yy + 6.8); yy += 10; }
  ctx.fillStyle = UI.sello; for (const l of mot) { ctx.fillText(l, CW / 2, yy + 6.8); yy += 10; }   // por que este avion no la lleva
  // LA FRASE: la caja de dialogo del vuelo, pegada en la carta (22/12, el autor: "tiene qe tener un estilo similar al dialogo in game")
  if (bh) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(bx + 1, by + 1.4, bw, bh);
    marcoPixel(bx, by, bw, bh, { fondo: '#070b0f', borde: no ? '#6d6a60' : P.acento, bordeA: 0.8, luz: '#1c262e' });
    const cx = bx + 2.5, cy = by + (bh - CP) / 2, img = retrato(cara); ctx.fillStyle = '#0d1319'; ctx.fillRect(cx, cy, CP, CP); if (no) ctx.filter = 'grayscale(1)'; if (img) ctx.drawImage(img, cx, cy, CP, CP); else silueta(cx, cy, CP); ctx.filter = 'none';
    marcoPixel(cx, cy, CP, CP, { borde: no ? '#6d6a60' : P.acento, bordeA: 0.8 });
    ctx.textAlign = 'left'; ctx.font = '5.4px monospace'; ctx.fillStyle = no ? '#9b9a92' : P.ink; const y0 = by + (bh - q.length * FQ) / 2 + 5.6; q.forEach((l, i) => ctx.fillText(l, cx + CP + 5, y0 + i * FQ));
  }
  ctx.restore();
  return yy + 1;
}
/** LA MINI (VER CARTAS): la misma carta, chica, centrada en (cx, cy). Lo que se lee va en `vis`, lo que queda a la vista cuando la de
 *  al lado la tapa. */
function drawMini(u, cx, cy, k, ang, vis, on, gastada, tit) {
  const c = txCarta(u), w = CW * k, h = CH * k, M = 3, kk = on ? 1.1 : 1; vis = Math.min(vis, w);
  const img = horneada(['mini', c.id, c.n, k.toFixed(2), vis.toFixed(1), gastada ? 1 : 0, tit.txt, tit.t].join('|'), w, h, M, CARTAS_IMG.complete && CARTAS_IMG.naturalWidth > 0, () => pintaMini(c, k, vis, gastada, tit));
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(kk, kk); ctx.translate(-w / 2, -h / 2);
  if (img) ctx.drawImage(img, -M, -M, img.width / SC, img.height / SC); else pintaMini(c, k, vis, gastada, tit);
  if (on) { ctx.strokeStyle = P.acento; ctx.lineWidth = 1.6; ctx.strokeRect(-1, -1, w + 2, h + 2); }
  ctx.restore();
}
// EL TITULO DE LA MINI, en UN renglon al lado del icono, como en la grande (22/12, el autor: "el problema es qe hay un salto de linea
// entre el icono y el texto", y "si los textos no entran elipsis o mas chico"): primero se achica hasta MINI_MIN, y recien despues se
// corta con "…". El II o el III del final (`fin`) queda siempre, y dos cartas de la mano nunca quedan iguales (ver titulosMini).
const MINI_MIN = 4, TIT_MINI = new Map(), miniBase = k => Math.max(4.8, Math.min(7, 16 * k)), miniIco = k => 0.42 + 0.028 * miniBase(k), miniX = (c, k) => (c.uso ? 3 : 2) + 4 + 5 * miniIco(k);
function tituloMini(nom, an, base, fin = (nom.match(/ I+$/) || [''])[0]) {
  const key = [nom, an.toFixed(1), base.toFixed(2), fin, document.fonts ? document.fonts.status : ''].join('|'); let q = TIT_MINI.get(key); if (q) return q;
  let t = base; const cabe = s => { ctx.font = filaFont(t); return ctx.measureText(s).width <= an; };
  while (t > MINI_MIN && !cabe(nom)) t = Math.max(MINI_MIN, t - 0.1);
  let txt = nom;
  if (!cabe(nom)) { let n = nom.length - fin.length; do txt = nom.slice(0, --n).replace(/[\s\-–(.]+$/, '') + '…' + fin; while (n > 1 && !cabe(txt)); while (t > 3 && !cabe(txt)) t -= 0.1; }
  q = { txt, t }; if (TIT_MINI.size > 400) TIT_MINI.clear(); TIT_MINI.set(key, q); return q;
}
/** Los titulos de toda la mano: si dos nombres distintos quedan cortados igual, esos se cortan al medio y dejan la ultima palabra
 *  (METRA… ORO, METR… PLATA). */
function titulosMini(L, k) {
  const base = miniBase(k), nom = L.map(l => mayusCarta(txCarta(l.c).name)), tit = L.map((l, i) => tituloMini(nom[i], l.vis - miniX(l.c, k) - 0.9, base));
  const rep = tit.map((a, i) => tit.some((b, j) => b.txt === a.txt && nom[j] !== nom[i]));
  rep.forEach((x, i) => { if (x) tit[i] = tituloMini(nom[i], L[i].vis - miniX(L[i].c, k) - 0.9, base, (nom[i].match(/ \S+( I+)?$/) || [''])[0]); });
  L.forEach((l, i) => { l.tit = tit[i]; });
}
function pintaMini(c, k, vis, gastada, tit) {
  const col = GRUPO_TINTA[c.grupo] || UI.tintaBaja, w = CW * k, h = CH * k;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(1, 1.6, w + 0.6, h + 0.6); papel(0, 0, w, h); ctx.save(); ctx.scale(k, k); vejez(c.id, CW, CH, 0.35); ctx.restore();
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  const xi = c.uso ? 3 : 2, an = vis - xi - 2;
  const tb = miniBase(k), hc = tb + 4.6, ei = miniIco(k); ctx.fillStyle = col; ctx.fillRect(0, 0, w, hc);   // (todas las franjas de la mano, iguales)
  ctx.save(); ctx.translate(xi + 3.2, hc / 2); ctx.scale(ei, ei); iconoGrupo(c.grupo || 'armas', 0, 0, UI.papel); ctx.restore();
  ctx.fillStyle = UI.papel; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = filaFont(tit.t); ctx.fillText(tit.txt, miniX(c, k), hc / 2 + tit.t * 0.05); ctx.textBaseline = 'alphabetic';
  const fy = hc + 1.5, fh = h - fy - 3, lado = iconoEscena(iconoDe(c)) ? Math.max(an, fh) : Math.min(vis * 1.12, fh * 1.15, 96); ctx.fillStyle = '#f3ecd9'; ctx.fillRect(xi, fy, w - 2 * xi, fh); ctx.save(); ctx.beginPath(); ctx.rect(xi + 1.2, fy + 1.2, w - 2 * xi - 2.4, fh - 2.4); ctx.clip();
  ctx.fillStyle = '#4b5a62'; ctx.fillRect(0, fy, w, fh); ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.fillRect(0, fy, w, fh); ctx.globalAlpha = 1; dibujoCarta(c, xi + an / 2 - lado / 2, fy + fh * 0.5 - lado / 2, lado); ctx.restore();
  if (c.uso) { ctx.strokeStyle = '#c8912c'; ctx.lineWidth = 1.4; ctx.strokeRect(0.7, 0.7, w - 1.4, h - 1.4); } else { ctx.strokeStyle = 'rgba(60,45,25,0.6)'; ctx.lineWidth = 0.6; ctx.strokeRect(0.3, 0.3, w - 0.6, h - 0.6); }
  if (gastada) { ctx.fillStyle = 'rgba(40,34,26,0.5)'; ctx.fillRect(0, hc, w, h - hc); ctx.fillStyle = 'rgba(40,34,26,0.25)'; ctx.fillRect(0, 0, w, hc); selloGoma(enMayus(T('cartas_usada')), xi + an / 2, fy + fh * 0.4, Math.max(5, 15.5 * k), -0.24, '#b02a1a', c.id, an + 4, 'rgba(240,230,206,0.8)'); }
  if (c.n > 1) { ctx.font = filaFont(6.5); const tt = '×' + c.n, tw = ctx.measureText(tt).width + 4; ctx.fillStyle = P.acento; ctx.fillRect(xi + an - tw + 1, fy, tw, 8.5); ctx.fillStyle = '#10161a'; ctx.fillText(tt, xi + an - tw + 3, fy + 6.7); }   // (arriba: abajo lo tapa la fila de adelante)
  ctx.restore();
}
// LA MANO de VER CARTAS: donde cayo cada una en el ultimo cuadro, en nativas ({ i, x, y, w, h, fila }, de atras para adelante): el mouse
// y las flechas de arriba y abajo se guian por esto. Las del banco, tambien aca.
export const CARTAS_HIT = [];
/** La carta que esta en (x, y), en nativas: la elegida primero (esta arriba de todas), y despues la de mas adelante. */
export function cartaEn(x, y, sel) {
  const en = r => r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h, s = CARTAS_HIT.find(r => r.i === sel);
  if (en(s)) return sel;
  for (let i = CARTAS_HIT.length - 1; i >= 0; i--) if (en(CARTAS_HIT[i])) return CARTAS_HIT[i].i;
  return -1;
}
/** La de la fila de arriba (dir -1) o de abajo (1) que queda mas cerca; la misma si no hay. */
export function cartaFila(sel, dir) {
  const s = CARTAS_HIT.find(r => r.i === sel); if (!s) return sel;
  const f = CARTAS_HIT.filter(r => r.fila === s.fila + dir).sort((a, b) => Math.abs(a.x + a.w / 2 - s.x - s.w / 2) - Math.abs(b.x + b.w / 2 - s.x - s.w / 2))[0];
  return f ? f.i : sel;
}
/** El tamaño de la mano que entra en `ancho` x `alto`: lo mas grande que se pueda. */
function tamMano(secs, ancho, alto) {
  // de todas las que entran, la que deja mas lugar para el NOMBRE (22/12: va en un renglon, al lado del icono): las filas se enciman mas
  // y las cartas menos. `cab(n)` = cuantas por fila en un sector de n, parejas; `paso` = de una carta a la otra, el mismo en todas
  let m = null, mejor = 0;
  for (let k = 0.44; k >= 0.2; k -= 0.01) for (const df of [0.8, 0.68, 0.56, 0.44, 0.3]) for (let max = 1; max <= 16; max++) {
    const w = CW * k, h = CH * k, cab = n => Math.ceil(n / Math.ceil(n / max)), por = Math.max(...secs.map(a => cab(a.length)));
    const paso = Math.min(w * 0.94, por > 2 ? (ancho - 6 - w * 2.12) / (por - 2) : w), dy = h * df, alza = 5 + h * 0.1;
    const entra = paso >= w * 0.6 && secs.reduce((s, a) => s + 18 + alza + (Math.ceil(a.length / cab(a.length)) - 1) * dy + h, 0) <= alto, nota = entra ? Math.min(paso, 52) + w * 0.25 + df * 8 + (df > 0.5 ? 60 : 0) : 0;   // (tapar mas de media carta, solo si no queda otra)
    if (nota > mejor || !mejor) {   // (si ninguna entra, la mas chica)
      m = { k, w, h, paso, cab, dy, alza }; mejor = nota; }
  }
  return m;
}
const MANO_X = new Map();   // donde esta cada una ahora: la fila se abre deslizandose
/** LA MANO: las activas, y debajo las usadas, abiertas en abanico. La fila de la elegida le hace lugar —el paso ya lo reserva: ninguna
 *  cambia de letra— y la de abajo se dibuja encima, asi la elegida no tapa ningun nombre. */
function drawMano(act, usa, sel, x0, top, t) {
  const M = tamMano([act, usa].filter(a => a.length), NW - x0 - 8, NH - 18 - top), filas = [], AB = M.w * 1.12 - M.paso; let y = top;
  CARTAS_HIT.length = 0; if (t < 0.05) MANO_X.clear();
  for (const [lista, id, base] of [[act, 'cartas_activas', 0], [usa, 'cartas_usadas', act.length]]) {
    if (!lista.length) continue;
    const tt = enMayus(T(id)) + '  ' + lista.reduce((n, c) => n + c.n, 0); ctx.textAlign = 'left'; ctx.font = labelFont(9); ctx.fillStyle = base ? '#8a959b' : P.acento; ctx.fillText(tt, x0 + 2, y + 9);
    const tw = ctx.measureText(tt).width; ctx.globalAlpha = 0.3; ctx.fillRect(x0 + tw + 8, y + 5, NW - x0 - tw - 18, 1); ctx.globalAlpha = 1;
    y += 13 + M.alza;
    const cab = M.cab(lista.length); for (let f = 0; f * cab < lista.length; f++) filas.push({ cs: lista.slice(f * cab, (f + 1) * cab), base: base + f * cab, y: y + f * M.dy + M.h / 2, g: base > 0 });
    y += (Math.ceil(lista.length / cab) - 1) * M.dy + M.h + 5;
  }
  const manos = filas.map(F => {
    const m = F.cs.length, js = sel - F.base, ps = M.paso;
    const L = F.cs.map((c, j) => {
      const d = j - (m - 1) / 2, meta = x0 + 4 + M.w / 2 + j * ps + (js >= 0 && js < m && j > js ? AB : 0) + (j === js && j ? M.w * 0.06 : 0), id = F.base + j, x = MANO_X.has(id) ? MANO_X.get(id) + (meta - MANO_X.get(id)) * 0.35 : meta;
      MANO_X.set(id, Math.abs(x - meta) < 0.1 ? meta : x);
      return { c, i: id, j, x, y: F.y + d * d * 0.35, a: j === js ? 0 : d * 0.018 + (azarCarta('g' + c.id)() - 0.5) * 0.05, vis: j === m - 1 ? M.w : ps - 0.5 };
    });
    return [...L.filter(l => l.j !== js), ...L.filter(l => l.j === js)];
  });
  titulosMini(manos.flat(), M.k);
  filas.forEach((F, fila) => {
    for (const l of manos[fila]) {
      const on = l.i === sel, yy = l.y - (on ? 4 + M.h * 0.05 : 0), kk = on ? 1.1 : 1; drawMini(l.c, l.x, yy, M.k, l.a, l.vis, on, F.g, l.tit);
      CARTAS_HIT.push({ i: l.i, fila, x: l.x - M.w * kk / 2, y: yy - M.h * kk / 2, w: M.w * kk, h: M.h * kk });
    }
  });
}
/** EL CARRUSEL de cartas completas (el banco y VER CARTAS de la pausa): la elegida (`sel`) al medio, las otras
 *  a los costados segun `w.vista`; `sello(i)` = el sello de la carta i (null si va en color). Deja en CARTAS_HIT donde
 *  quedo cada una (el clic). */
function carrusel(todas, sel, w, sello) {
  const y0 = 44, paso = 138;
  // de la mas lejana a la elegida: la elegida queda arriba de todo
  const orden = todas.map((u, i) => i).sort((a, b) => Math.abs(b - w.vista) - Math.abs(a - w.vista));
  CARTAS_HIT.length = 0;
  for (const i of orden) {
    const d = i - w.vista, ad = Math.min(1.6, Math.abs(d));
    if (Math.abs(d) > 2.2) continue;
    const k = 1 - 0.2 * Math.min(1, ad), on = i === sel;
    const sacude = on && w.sacude > 0 ? Math.sin(w.sacude * 60) * 3 * w.sacude / 0.35 : 0;
    const x = NW / 2 + d * paso - (CW * k) / 2 + sacude, y = y0 + (CH * (1 - k)) / 2;
    ctx.globalAlpha = 1 - 0.45 * Math.min(1, ad);
    drawCartaBanco(todas[i], x, y, k, on, w.t, sello(i));
    if (w.tienda) precioCarta(x + CW * k / 2, y + CH * k, k, w.tienda.precios[i], w.tienda.puntos);
    ctx.globalAlpha = 1; CARTAS_HIT.push({ i, fila: 0, x, y, w: CW * k, h: CH * k });
  }
}
/** LA ETIQUETA DEL PRECIO, colgada del borde de abajo de la carta (25/12): en rojo, y con el porque, si no alcanza. */
function precioCarta(cx, yb, k, precio, puntos) {
  const da = puntos >= precio, t1 = enMayus(T('tienda_precio', { n: precio })), t2 = da ? '' : T('tiendaFalta');
  ctx.save(); ctx.translate(cx, yb); ctx.scale(k, k); ctx.textAlign = 'center';
  ctx.font = labelFont(9); const w1 = ctx.measureText(t1).width; ctx.font = descFont(8); const w = Math.max(w1, t2 ? ctx.measureText(t2).width : 0) + 14, h = da ? 14 : 23, y = 6 - h;
  marcoPixel(-w / 2, y, w, h, { fondo: '#0a0f13', borde: da ? '#7fe07a' : P.warn, bordeA: 0.9, luz: '#1c262e' });
  ctx.font = labelFont(9); ctx.fillStyle = da ? '#7fe07a' : P.warn; ctx.fillText(t1, 0, y + 10);
  if (t2) { ctx.font = descFont(8); ctx.fillStyle = P.ink; ctx.fillText(t2, 0, y + 19); }
  ctx.restore();
}
export function drawBanco(w) {
  mandoCarta = { pad: !!w.joy, padTxt: w.padTxt || (t => t) };
  panel();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.acento; ctx.font = titleFont(18);
  ctx.fillText(enMayus(T(w.tienda ? 'tienda_titulo' : 'banco_titulo')), NW / 2, 22);
  ctx.fillStyle = P.dim; ctx.font = descFont(9);
  ctx.fillText(w.tienda ? T('tienda_sub') : T('banco_sub', { n: w.libreta }), NW / 2, 35);
  const todas = w.rota ? [...w.offer, w.rota] : w.offer;
  const sel = Math.min(w.sel, todas.length - 1);
  if (!todas.length) { CARTAS_HIT.length = 0; ctx.fillStyle = P.ink; ctx.font = descFont(11); ctx.fillText(T('tiendaVacia'), NW / 2, NH / 2); }   // (LA TIENDA, con todo comprado)
  carrusel(todas, sel, w, i => (i >= w.offer.length ? T('banco_rota') : w.tienda && w.tienda.precios[i] > w.tienda.puntos ? GRIS : null));
  // LOS TIPOS DE LA OFERTA (22/11, el autor: "arriba a la derecha, fuera del selector, los 3 iconos con los tipos"):
  // el icono del grupo de cada carta ofrecida, en su color; la que esta elegida, mas grande y con su raya
  w.offer.forEach((u, i) => {
    const n = w.offer.length, cx = NW - 22 - (n - 1 - i) * 22, cy = 20, on = i === sel;
    const c = GRUPO_COL[u.grupo] || P.dim;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(on ? 1.9 : 1.4, on ? 1.9 : 1.4); ctx.globalAlpha = on ? 1 : 0.55;
    iconoGrupo(u.grupo || 'armas', 0, 0, c); ctx.restore();
    if (on) { ctx.fillStyle = c; ctx.fillRect(cx - 7, cy + 12, 14, 2); }
  });
  ctx.fillStyle = P.dim; ctx.font = descFont(9); ctx.textAlign = 'center';
  dibujaPie(w.tienda ? 'tienda_hint' : sel >= w.offer.length ? 'banco_hint_rota' : 'banco_hint', NW / 2, NH - 8);
  // LA TIENDA DEL SOBREVUELO (23/11): los puntos que tenes (el precio va en cada carta, 25/12)
  if (w.tienda) {
    ctx.textAlign = 'left'; ctx.font = labelFont(11); ctx.fillStyle = P.acento;
    ctx.fillText(enMayus(T('tienda_puntos', { n: w.tienda.puntos })), 14, 22);
  }
  ctx.textAlign = 'left';
}

// EL HANGAR (estado 'carga', PLAN_NAFTA_ALCANCE N7): despues del briefing y antes de despegar, desde
// M3. Tres tarjetas, una por carga elegible. Los numeros los arma game.js (`w.rows`) — el dibujo no
// sabe de nafta: lee lo que le pasan. `sinChancha` marca las cargas que dependen de ella cuando la
// mision no la tiene: es la frase del briefing de M10 convertida en un renglon rojo.
export function drawCarga(w) {
  panel();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.acento; ctx.font = titleFont(24);
  ctx.fillText(enMayus(T('cargaTitle')), NW / 2, 40);
  ctx.fillStyle = P.body; ctx.font = labelFont(12);
  ctx.fillText(T('cargaSub'), NW / 2, 62);
  const x = 52, wCard = NW - 104, hCard = 34, y0 = 76;   // (22/12) con la letra de los menus la tarjeta es mas baja: entran las cuatro y el pie
  for (let i = 0; i < w.rows.length; i++) {
    const r = w.rows[i], y = y0 + i * (hCard + 8), on = i === w.sel;
    ctx.globalAlpha = on ? 0.16 : 0.06; ctx.fillStyle = on ? P.acento : P.body;
    ctx.fillRect(x, y, wCard, hCard); ctx.globalAlpha = 1;
    ctx.strokeStyle = on ? P.acento : '#3a464c'; ctx.strokeRect(x + 0.5, y + 0.5, wCard, hCard);
    ctx.textAlign = 'left';
    if (on) { ctx.fillStyle = P.acento; ctx.font = 'bold 12px monospace'; ctx.fillText('>', x - 16, y + 20); }
    ctx.fillStyle = on ? P.acento : P.body; ctx.font = letraNombre();
    ctx.fillText(enMayus(r.nombre), x + 12, y + 12);
    ctx.textAlign = 'right'; ctx.fillStyle = P.dim; ctx.font = letraNota();
    ctx.fillText(r.datos, x + wCard - 10, y + 12);
    ctx.textAlign = 'left'; ctx.fillStyle = P.body; ctx.font = letraDetalle();
    ctx.fillText(r.desc, x + 12, y + 21.5);
    if (r.aviso) { ctx.fillStyle = P.warn; ctx.font = letraNota(); ctx.fillText(r.aviso, x + 12, y + 30.5); }
  }
  // LA BOMBA DEL BUQUE de hoy, con su dato curioso (data/bombas.js): no se elige — la trae la fecha
  if (w.bomba) {
    ctx.textAlign = 'center'; ctx.fillStyle = P.dim; ctx.font = letraNota();
    ctx.fillText(w.bomba, NW / 2, y0 + w.rows.length * (hCard + 8) + 1);
  }
  if (Math.sin(w.t * 4) > -0.3) {
    ctx.fillStyle = P.dim; ctx.font = letraDetalle(); ctx.textAlign = 'center';
    dibujaPie('modeHint', NW / 2, w.bomba ? NH - 9 : NH - 14, 9);   // con la ficha de la bomba, mas abajo
  }
  ctx.textAlign = 'left';
}

/** Las filas de la raiz de la PAUSA como quedaron dibujadas, en nativas: { i, a, b, x0, x1 } (el mouse, game.js `optPuntero`). */
export const PAUSA_HIT = [];
export function drawPause(w) {
  PAUSA_HIT.length = 0;
  mandoCarta = { pad: !!w.joy, padTxt: w.padTxt || (t => t) };
  // el velo, al 68 % (22/12; antes 82 %): se ve el vuelo y las letras se leen hasta con el sol de frente (medido, PROPUESTA_ESTILO_22-12.md).
  // Las cartas y los controles, que son para leer, lo llevan mas cerrado
  ctx.fillStyle = w.view === 'menu' || w.view === 'save' ? '#070a0dad' : '#070a0dd2';
  ctx.fillRect(0, 0, NW, NH);
  // VER CARTAS (modos sueltos, 18/10, el autor: "dos sectores, uno con ACTIVAS y otro con USADAS debajo, y las
  // cartas chicas en una version reducida; cada vez que seleccionamos una la vemos en 100%; si pasamos a la
  // siguiente, la anterior vuelve a su version chica: solo imagen, nombre y cantidad"). Las repetidas van en
  // una sola, con su ×N. Izquierda / derecha recorren (las activas y despues las usadas), arriba / abajo leen
  // la grande. La grande crece desde su lugar (`w.cartasCrece` 0..1) y se acomoda adentro de la pantalla.
  if (w.view === 'cartas' && w.cartas) {
    const { activas, usadas } = w.cartas, todas = [...activas, ...usadas];
    ctx.textAlign = 'center';
    tituloLogo(enMayus(T('pauseCartas')), NW / 2, 22, 14, P.acento, 'center');
    if (!todas.length) {
      ctx.fillStyle = P.dim; ctx.font = cartaFont(); ctx.fillText(T('cartas_ninguna'), NW / 2, 130);
      if (w.alto) w.alto(0, 0);
    } else {
      const sel = Math.min(w.cartasSel || 0, todas.length - 1);
      // la grande, fija a la izquierda; la mano, a la derecha (22/12: las minis son la misma carta, chica y en abanico)
      drawMano(activas, usadas, sel, 176, 32, w.t);
      // LA ELEGIDA AL 100%, a la izquierda: aparece con un salto chico cada vez que se cambia
      const e = Math.max(0, Math.min(1, w.cartasCrece == null ? 1 : w.cartasCrece)), k = 0.9 + 0.1 * (1 - Math.pow(1 - e, 3));
      const fx = 12 + (CW * (1 - k)) / 2, fy = 38 + (CH * (1 - k)) / 2;
      ctx.globalAlpha = 0.4 + 0.6 * e;
      drawCartaBanco(todas[sel], fx, fy, k, true, w.t, sel >= activas.length ? T('cartas_usada') : null);
      ctx.globalAlpha = 1;
      if (w.alto) w.alto(0, todas.length);
    }
    ctx.fillStyle = P.dim; ctx.font = descFont(9); ctx.textAlign = 'center';
    dibujaPie('cartas_pie', NW / 2, NH - 6, 9);
    ctx.textAlign = 'left';
    return;
  }
  if (w.view === 'controls') { veloTablero(); drawControles({ tab: w.ctrlTab | 0, scroll: w.ctrlScroll | 0, foco: w.ctrlFoco, edita: w.edita, enUso: w.enUso, padTxt: w.padTxt, joy: w.joy, velo: false }); return; }
  ctx.textAlign = 'center';
  tituloLogo((w.titulo || T('pauseTitle')).toUpperCase(), NW / 2, 56, 20, P.acento, 'center');

  if (w.view === 'save') {
    const x = 52, y0 = 96, rh = 17;
    ctx.textAlign = 'left'; ctx.fillStyle = P.dim; ctx.font = labelFont(9);
    ctx.fillText(enMayus(T('pauseSaveRow')), x, y0 - 18);
    for (let i = 0; i < w.saveRows.length; i++) {
      const r = w.saveRows[i], y = y0 + i * rh, on = i === w.saveSel;
      ctx.font = letraNombre();
      // slot nuevo (id null) o partida existente para PISAR
      const rot = r.id === null ? enMayus(T('saveNew')) : saveLabel(r);
      if (on) insignia(x, y, ctx.measureText(rot).width, P.acento);
      ctx.fillStyle = on ? P.acento : P.ink; ctx.fillText(rot, x, y);
    }
    ctx.textAlign = 'center'; ctx.fillStyle = '#b4c0c5'; ctx.font = labelFont(7);
    ctx.fillText(T('saveOver'), NW / 2, NH - 12);
    return;
  }

  // ---- menu raiz ----
  // (27/11, el autor: "achica un poco las letras y subilo mas para que no quede tan abajo"): la ultima fila y el
  // [ESC] caian sobre el tablero de relojes. Letra 13 → 11, filas 28 → 21 y arriba; el [ESC] va pegado a la lista
  // LA PAUSA VA EN MAYUSCULAS (21/12, el autor via DEMO, despues del pase a minuscula de los menus: "aca si estaba bien la
  // mayuscula completa"): el titulo, las filas y el pie, al dibujar — las claves las comparten las pantallas que abre
  // …y 11 → 8 con filas de 17 (22/12, el autor: la letra del menu principal en todos los menus)
  // (25/12, el autor: "separar visualmente lo del juego —mapa, cartas— de la configuracion"; "no pondria texto en ese divisor, solo dividirlo"): dos bloques y una raya
  // (y despues: "mas chica, amarilla", "esta muy empujado hacia abajo")
  const corte = w.rows.findIndex(r => r.conf), SEP = 9, rh = w.rows.length > 7 ? 15 : 17, y0 = 88;
  const yFila = i => y0 + i * rh + (corte >= 0 && i >= corte ? SEP : 0);
  if (corte > 0) { const y = yFila(corte) - (SEP + rh + 6) / 2; ctx.fillStyle = P.acento; ctx.globalAlpha = 0.75; ctx.fillRect(NW / 2 - 26, y - 0.4, 52, 0.8); ctx.globalAlpha = 1; }
  for (let i = 0; i < w.rows.length; i++) {
    const r = w.rows[i], y = yFila(i), on = i === w.sel, rot = r.label.toUpperCase();
    const col = r.off ? (on ? '#b4c0c5' : '#7f8d94') : r.quit ? (on ? '#ff9d84' : '#e0a08c') : on ? P.acento : P.ink;   // (`off`: no se puede ahora, y la fila dice por que)
    ctx.textAlign = 'center'; ctx.font = letraNombre();
    if (on) insigniaCentrada(NW / 2, y, ctx.measureText(rot).width, col);   // (22/12: sin tira de papel)
    ctx.fillStyle = col;
    ctx.fillText(rot, NW / 2, y);
    const an = ctx.measureText(rot).width / 2; PAUSA_HIT.push({ i, a: y - rh + 5, b: y + 5, x0: NW / 2 - an - 16, x1: NW / 2 + an + 16 });
    // EL GLOBITO de la fila marcada (25/12, el autor: "tienda en gris, y si te pones arriba, un tooltip"): al costado, sin mover nada
    if (on && r.tip) {
      ctx.font = descFont(9); const w2 = ctx.measureText(r.tip).width + 14, x = Math.round(NW / 2 + an + 24);
      marcoPixel(x, y - 11, w2, 15, { fondo: '#0a0f13', borde: P.acento, bordeA: 0.8, luz: '#1c262e' });
      ctx.fillStyle = P.acento; ctx.fillRect(x - 3, y - 5, 3, 3);
      ctx.textAlign = 'left'; ctx.fillStyle = P.ink; ctx.fillText(r.tip, x + 7, y); ctx.textAlign = 'center';
    }
  }
  const yPie = yFila(w.rows.length - 1) + 20;
  // flash de confirmacion del guardado (late un rato y se va)
  if (w.msg >= 0 && w.msg < 1.6) {
    ctx.fillStyle = Math.sin(w.t * 10) > -0.4 ? P.acento : P.dim; ctx.font = letraNombre();
    ctx.fillText(T('pauseSaved').toUpperCase(), NW / 2, yPie + 14);
  }
  ctx.fillStyle = '#b4c0c5'; ctx.font = labelFont(7);
  // (el boton, DIBUJADO: el del control que se esta usando)
  { const gl = glifos.glifosDe(padActivo() ? padTexto('START · ◯') : 'ESC', padActivo()), rot = enMayus(T('pauseResume')), a = glifos.medir(gl, 9), tw = ctx.measureText(rot).width, x = NW / 2 - (a + 5 + tw) / 2;
    glifos.dibujar(gl, x, yPie - 7, 9, w.t); ctx.textAlign = 'left'; ctx.fillStyle = '#b4c0c5'; ctx.font = labelFont(7); ctx.fillText(rot, x + a + 5, yPie); }
  // LA PLACA DEL TEMA tambien en la raiz de la pausa (9/12, el autor: "quiero poder cambiar la musica en el panel de
  // pausa, ademas de opciones"), arriba a la derecha como en OPCIONES
  drawTemaPlaca(w.tema, NW - 46, 44);   // (22/12: 30 → 44, debajo del contador de puntos)
  ctx.textAlign = 'left';
}

// ---------- EL ALBUM DE MALVINAS (22/11/2026, data/album.js) ----------
// A la izquierda la grilla de figuritas (las tapadas, un signo de pregunta); a la derecha el panel DEDICADO de la
// marcada: su dibujo, que hace, el dato y la historia. Flechas recorren la grilla; ESC vuelve.
export const ALBUM_COLS = 7;
/** Lo tocable del album tal como se dibujo (coordenadas de mundo): las figuritas `{ i, x, y, s }` y las pestañas `{ c, a, b }`. Lo lee el mouse (game.js). */
export const ALBUM_HIT = { celdas: [], tabs: [] };
const ALB = { x: 14, y: 52, celda: 27, filas: 7, px: 212, py: 40, pw: 256, ph: 208 };   // (py: debajo del boton de musica del lobby)
/** `w` = { entradas, vistos (Set), sel, t, lee (id → { que, dato, historia }) } */
// ---------- EL RANKING (30/11, el autor: "un LEADERBOARD: puntos totales, por mision y por avion") ----------
// Tres pestañas; abajo el top 10 mundial y, si no estas entre ellos, tu fila con los de alrededor. Los nombres son los de
// Steam. Sin Steam (o sin conexion) lo dice y nada mas.
// AGRADECIMIENTOS (13/12, el autor via FEEDBACK STEAM): el documental que lo motivo (con el icono de YouTube) y los
// agradecimientos especiales (con el de Instagram). Los iconos, dibujados aca —sin imagenes—; los links son texto.
function iconoYoutube(x, y, h) {
  const w = h * 1.42, r = h * 0.28;
  ctx.fillStyle = '#e8322a'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath();
  ctx.moveTo(x + w * 0.4, y + h * 0.28); ctx.lineTo(x + w * 0.4, y + h * 0.72); ctx.lineTo(x + w * 0.66, y + h * 0.5); ctx.closePath(); ctx.fill();
  return w;
}
function iconoInstagram(x, y, h, col = '#e8eef0') {
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(0.8, h * 0.11);
  const i = ctx.lineWidth / 2;
  ctx.beginPath(); ctx.roundRect(x + i, y + i, h - 2 * i, h - 2 * i, h * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + h / 2, y + h / 2, h * 0.22, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + h * 0.76, y + h * 0.24, h * 0.065, 0, Math.PI * 2); ctx.fill();
  return h;
}
export function drawGracias(w) {
  panel();
  const X = 40;
  ctx.textAlign = 'left'; ctx.fillStyle = P.acento; ctx.font = titleFont(15);
  ctx.fillText(enMayus(T('gr_titulo')), X, 24);
  let y = 50;
  const iw = iconoYoutube(X, y - 8, 10);
  ctx.fillStyle = P.acento; ctx.font = menuFont(9); ctx.fillText(T('gr_url'), X + iw + 5, y);
  y += 16; ctx.fillStyle = P.foam; ctx.font = menuFont(9); ctx.fillText(T('gr_l1'), X, y);
  y += 12; ctx.fillStyle = P.body; ctx.font = menuFont(8); ctx.fillText(T('gr_l2'), X, y, NW - 2 * X);
  y += 11; ctx.fillText(T('gr_l3'), X, y, NW - 2 * X);
  y += 26; ctx.fillStyle = P.acento; ctx.font = menuFont(10); ctx.fillText(enMayus(T('gr_esp')), X, y);
  y += 6;
  for (const h of ['elprofeborda', 'jmrozas', 'pintando_la_historia']) {
    y += 15;
    iconoInstagram(X, y - 9, 10);
    ctx.fillStyle = P.foam; ctx.font = menuFont(9); ctx.fillText(h, X + 15, y);
  }
  ctx.textAlign = 'center'; ctx.fillStyle = P.dim; ctx.font = labelFont(7);
  // LOS DATOS (19/12): de donde sale la costa del mapa del libro. Aparte de los agradecimientos, que son del autor
  ctx.font = labelFont(5.5); ctx.textAlign = 'left'; ctx.fillText(tx(CREDITO_COSTA), X, NH - 26);
  ctx.textAlign = 'center'; ctx.font = labelFont(7);
  dibujaPie('gr_pie', NW / 2, NH - 10, 9);
  ctx.textAlign = 'left';
}

export function drawRanking(w) {
  // AL PAPEL (21/12, el autor via DEMO: "actualicemos toda la UI de aca con el nuevo esquema de UI"): el encabezado de los submenus
  // (logo arriba a la derecha, el nombre y su raya), a la IZQUIERDA lo que se elige —pestañas, mision, avion— con la marcada en su
  // tira de papel, y a la DERECHA la tabla en una HOJA PEGADA, escrita a maquina: el puesto, el piloto y los puntos; la tuya
  // resaltada con marcador y los tres primeros en el rojo del sello.
  const X = EST_X;
  encabezadoEstad('ranking');

  // LA COLUMNA DE LA IZQUIERDA. La fila con el foco lleva el cursor > afuera, como el menu principal
  const LW = EST_LW, R = EST_HOJA;
  RANK_HIT.length = 0;
  const cursor = (fila, cy) => { if (w.fila === fila) estrellita(X - 8, cy, P.acento); };   // (22/12) el foco es LA ESTRELLA: pasa de la pestaña a la mision o al avion
  const flechas = (x, cw, cy, izq, der, col) => {
    ctx.font = menuFont(8); ctx.textAlign = 'center'; ctx.fillStyle = col;
    if (izq) ctx.fillText('◄', x + 6, cy + 3); if (der) ctx.fillText('►', x + cw - 6, cy + 3);
    ctx.textAlign = 'left';
  };
  // el subtitulo (30/11, el autor), partido en la columna: a la derecha va la hoja
  ctx.fillStyle = P.dim; ctx.font = letraNota();
  subEstad(w.tab === 3 ? 'est_sub' : 'rankDesc');
  let y = EST_Y0;
  // UN AVION en su ficha de papel: el dibujo grande y el nombre a maquina (`k` null = TODOS)
  const fichaAvion = (keys, sel, nf) => {
    const k = keys[sel], pl = k && PLANES.find(q => q.key === k), on = w.fila === nf, CH = 40;
    hojaPegada(X, y, LW, CH, { k: 0.6, id: 'rk|' + (k || 'todos'), cintas: [[1, 0, 0.75]] });   // (21/12) el papel de la hoja de al lado y UNA cinta, lejos de las flechas (el autor: "Sí, en las dos")
    if (pl && pl.ready && pl.img && pl.img.naturalWidth) {
      const iw = 74, ih = Math.min(24, iw * pl.img.naturalHeight / pl.img.naturalWidth);
      ctx.drawImage(pl.img, X + (LW - iw) / 2, y + 3 + (24 - ih) / 2, iw, ih);
    }
    ctx.textAlign = 'center';
    if (!k) { ctx.font = maqNombre(); tinta(enMayus(T('rankTodos')), X + LW / 2, y + CH / 2 + 3, UI.tinta, 7); }
    else { ctx.font = maqNombre(); let nom = enMayus(pl ? nombreMenu(txDato(pl.name)) : k); while (ctx.measureText(nom).width > LW - 30 && nom.length > 3) nom = nom.slice(0, -2) + '…'; tinta(nom, X + LW / 2, y + CH - 4, UI.tinta, sel); }
    ctx.textAlign = 'left';
    flechas(X, LW, y + CH / 2, sel > 0, sel < keys.length - 1, on ? UI.sello : UI.tintaBaja);
    cursor(nf, y + CH / 2);
    RANK_HIT.push({ x0: X, x1: X + LW, y0: y, y1: y + CH, fila: nf });
    y += CH + 6;
  };
  // LAS PESTAÑAS, una debajo de la otra como en MIS DATOS (21/12); debajo de la elegida se abre lo suyo
  const abre = () => {
    y -= 4;
    if (w.tab === 0 || w.tab === 3) {
      // TOTAL: lo que suma, debajo de la pestaña como la descripcion de cualquier menu (y CONTRARRELOJ: que es de aca)
      ctx.font = menuFont(DESC_FOTO_PX); ctx.fillStyle = P.acento; ctx.textAlign = 'left';
      const ls = renglones(T(w.tab === 3 ? 'rankCRDesc' : 'rankTotalDesc'), LW);
      ls.forEach((l, i) => ctx.fillText(l, X, y + i * 9));
      y += ls.length * 9 + 2;
    } else if (w.tab === 2) {
      // POR JUEGO: la mision en su tira, con ◄ ► si hay mas; abajo el avion (arranca en TODOS)
      const ms = w.misiones || [], m = ms[w.mi];
      const cm = w.fila === 1 ? P.acento : P.ink;
      ctx.font = menuFont(8); ctx.textAlign = 'center'; ctx.fillStyle = cm;
      // (21/12, "Mayus - minus") las del libro, con su nombre de menu; los modos sueltos, como en MIS DATOS
      let nom = !m ? '—' : enMayus(LIBRO_VUELO.some(q => q.id === m.id) ? nombreMenu(m.nombre) : T('est_m_' + m.id)); while (ctx.measureText(nom).width > LW - 26 && nom.length > 3) nom = nom.slice(0, -2) + '…';
      ctx.fillText(nom, X + LW / 2, y + 10); ctx.textAlign = 'left';
      flechas(X, LW, y + 7, w.mi > 0, w.mi < ms.length - 1, cm);
      cursor(1, y + 7);
      RANK_HIT.push({ x0: X, x1: X + LW, y0: y, y1: y + 14, fila: 1 });
      y += 20;
      fichaAvion([null, ...((m || {}).aviones || [])], w.av, 2);
    } else fichaAvion(w.aviones || [], w.pa, 1);   // POR AVION (tab 1): solo los aviones
    y += w.tab === 1 || w.tab === 2 ? 11 : 7;
  };
  RANK_TABS.forEach((k, i) => {
    const on = i === w.tab;
    pestania(T(k), y, on, on && w.fila === 0);
    RANK_HIT.push({ x0: X - 15, x1: X + LW, y0: y - 11, y1: y + 5, i });
    y += EST_PASO;
    if (on) abre();
  });

  // LA HOJA, a la derecha
  hojaPegada(R.x, R.y, R.w, R.h, { k: 0.8, id: 'ranking', sin: ['l'] });
  const sx = R.x + 12, sw = R.w - 24, d = w.datos || {};   // (el margen de MIS DATOS)
  ctx.font = fuenteCruda('SpecialElite', 8);
  const msg = d.estado === 'sinSteam' ? 'rankSinSteam' : d.estado === 'error' ? 'rankError' : d.estado === 'cargando' ? 'rankCargando' : null;
  const filas = (d.top || []).slice();
  const aviso = clave => {   // lo que se dice cuando no hay tabla: a maquina, en el medio de la hoja
    ctx.textAlign = 'center'; ctx.font = fuenteCruda('SpecialElite', 8.5);
    const ls = renglones(T(clave), sw - 10), y0 = R.y + R.h / 2 - (ls.length - 1) * 5.5;
    ls.forEach((l, i) => tinta(l, R.x + R.w / 2, y0 + i * 11, UI.tinta, i + 3));
    ctx.textAlign = 'left';
  };
  if (w.tab === 3) {   // CONTRARRELOJ: las mejores apuestas ganadas en este equipo (game.js, rasante_contrarreloj_mejores)
    const L = (w.mejores || []).slice(0, CONTRARRELOJ.MEJORES);
    if (!L.length) { aviso('crSinMejores'); return; }
    ctx.textAlign = 'center'; tinta(T('crMejores'), R.x + R.w / 2, R.y + 19, UI.sello, 5);
    L.forEach((f, i) => {
      const yy = R.y + 42 + i * 22;
      ctx.font = fuenteCruda('SpecialElite', 9); ctx.textAlign = 'right';
      tinta(String(i + 1), sx + 16, yy, UI.sello, i);
      tinta('+' + crNum(f.gana), sx + sw, yy, CR_VERDE, i + 40);
      ctx.textAlign = 'left'; tinta(T('crAros', { n: f.aros }) + ' · ' + crTiempo(f.seg), sx + 24, yy, UI.tinta, i + 20);
      ctx.font = fuenteCruda('SpecialElite', 6.5); tinta(T('crn_' + f.nivel) + (f.fecha ? ' · ' + f.fecha : ''), sx + 24, yy + 8.5, UI.tintaBaja, i + 60);
    });
    ctx.textAlign = 'left'; return;
  }
  if (msg) { aviso(msg); return; }
  if (!filas.length) { aviso('rankVacio'); return; }
  const RH = 10.5, yoEnTop = filas.some(f => f.yo);
  const fila = (f, yy, i) => {
    ctx.font = fuenteCruda('SpecialElite', 8);
    if (f.yo) {   // la tuya, con marcador amarillo (el resaltado de la seleccion en el papel)
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255, 214, 64, 0.75)';
      ctx.beginPath(); ctx.moveTo(sx - 3, yy - 7.2); ctx.lineTo(sx + sw + 3, yy - 7.6); ctx.lineTo(sx + sw + 2, yy + 2.4); ctx.lineTo(sx - 2, yy + 2.8); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.textAlign = 'right';
    tinta(String(f.puesto), sx + 16, yy, f.puesto <= 3 ? UI.sello : UI.tinta, i);
    ctx.textAlign = 'left';
    let nom = f.nombre || '—';
    while (ctx.measureText(nom).width > sw - 82 && nom.length > 3) nom = nom.slice(0, -2) + '…';
    tinta(nom, sx + 24, yy, UI.tinta, i + 20);
    ctx.textAlign = 'right';
    tinta(Math.round(f.puntos).toLocaleString(getLang() === 'en' ? 'en-US' : 'es-AR'), sx + sw, yy, UI.tinta, i + 40);
    ctx.textAlign = 'left';
  };
  let yy = R.y + 17;
  const cabe = Math.max(3, Math.floor((R.y + R.h - 6 - yy) / RH) + 1);
  const mio = (d.mio || []).filter(f => !filas.some(g => g.puesto === f.puesto));
  const extra = !yoEnTop && mio.length ? Math.min(3, mio.length) : 0;
  const nTop = Math.min(filas.length, cabe - (extra ? extra + 1 : 0));
  filas.slice(0, nTop).forEach((f, i) => { fila(f, yy, i); yy += RH; });
  if (extra) {
    // el corte: una linea de puntos a maquina entre el top y los tuyos
    ctx.textAlign = 'center'; ctx.font = fuenteCruda('SpecialElite', 8); tinta('· · · · ·', R.x + R.w / 2, yy - 2, UI.tinta, 9); ctx.textAlign = 'left';
    yy += RH;
    mio.slice(0, extra).forEach((f, i) => { fila(f, yy, i + 60); yy += RH; });
  }
}

export function drawAlbum(w) {
  albumAbierto();
  albumPlanes = w.planes || [];
  const n = w.entradas.length, vistos = w.vistos, todas = w.todas || w.entradas;
  const cuenta = l => l.filter(e => !e.prox || vistos.has(e.id));   // (21/12: las PRÓXIMAMENTE no cuentan en el total)
  const nVistos = todas.filter(e => vistos.has(e.id)).length;
  ctx.textAlign = 'left'; ctx.fillStyle = UI.sello; ctx.font = titleFont(11);
  ctx.fillText(enMayus(T('albumTitulo')), ALB.x, 24);
  ctx.fillStyle = UI.tintaBaja; ctx.font = labelFont(7);
  const deCat = todas.filter(e => e.cat === (w.cats || [])[w.cat]);
  ctx.fillText(T('albumCuenta', { n: nVistos, de: cuenta(todas).length }) + '   ·   ' + T('albumCat_' + (w.cats || [])[w.cat]) + ' ' + deCat.filter(e => vistos.has(e.id)).length + '/' + cuenta(deCat).length, ALB.x, 34);
  // LAS SECCIONES (22/11): una pestaña por clase de figurita, con lo destapado de cada una; Q / E (L1 / R1) cambian
  ALBUM_HIT.celdas.length = 0; ALBUM_HIT.tabs.length = 0;
  let tx = ALB.x;
  (w.cats || []).forEach((c, i) => {
    const deEsta = todas.filter(e => e.cat === c), v = deEsta.filter(e => vistos.has(e.id)).length;
    const nueva = w.nuevos && deEsta.some(e => w.nuevos.has(e.id));
    const txt = enMayus(T('albumCat_' + c));   // (el conteo, arriba: con el numero las pestañas pasaban por debajo del boton de musica)
    ctx.font = letraNombre(); const tw = ctx.measureText(txt).width;   // (en negrita: la letra de los titulos)
    const on = i === w.cat;
    if (on) { ctx.fillStyle = UI.sello; ctx.globalAlpha = 0.18; ctx.fillRect(tx - 2, 37, tw + 4, 9); ctx.globalAlpha = 1; ctx.fillRect(tx - 2, 45, tw + 4, 1); }
    ctx.fillStyle = on ? UI.sello : UI.tintaBaja; ctx.fillText(txt, tx, 44);
    if (nueva) { ctx.fillStyle = '#e8321e'; ctx.beginPath(); ctx.arc(tx + tw + 2.5, 38.5, 1.8, 0, Math.PI * 2); ctx.fill(); }
    ALBUM_HIT.tabs.push({ c: i, a: tx - 3, b: tx + tw + 5 });
    tx += tw + 8;
  });
  // LA GRILLA, con scroll por filas para que la marcada siempre se vea
  const filaSel = Math.floor(w.sel / ALBUM_COLS), filasTot = Math.ceil(n / ALBUM_COLS);
  const desde = Math.max(0, Math.min(filasTot - ALB.filas, filaSel - Math.floor(ALB.filas / 2)));
  for (let i = desde * ALBUM_COLS; i < Math.min(n, (desde + ALB.filas) * ALBUM_COLS); i++) {
    const e = w.entradas[i], f = Math.floor(i / ALBUM_COLS) - desde, c = i % ALBUM_COLS;
    const x = ALB.x + c * ALB.celda, y = ALB.y + f * ALB.celda, s = ALB.celda - 3, on = i === w.sel, visto = vistos.has(e.id);
    const col = GRUPO_COL[e.grupo] || P.dim;
    ALBUM_HIT.celdas.push({ i, x, y, s });
    if (visto) estampita(e, x, y, s, on, col, i, w.nuevos && w.nuevos.has(e.id), w.t);
    else huecoAlbum(x, y, s, on, i, e.prox);
  }
  // la barrita de scroll de la grilla
  if (filasTot > ALB.filas) {
    const hT = ALB.filas * ALB.celda - 3, bh = hT * ALB.filas / filasTot, by = ALB.y + (hT - bh) * desde / (filasTot - ALB.filas);
    ctx.fillStyle = UI.renglon; ctx.fillRect(ALB.x + ALBUM_COLS * ALB.celda + 1, ALB.y, 2, hT);
    ctx.fillStyle = UI.tintaBaja; ctx.fillRect(ALB.x + ALBUM_COLS * ALB.celda + 1, by, 2, bh);
  }
  const marcada = w.entradas[w.sel], vista = !!marcada && vistos.has(marcada.id);
  drawAlbumDetalle(marcada, vista, w);
  if (w.zoom && vista) albumZoom(marcada, w);
  albumPie(w, vista);
}
// LA ESTAMPITA AMPLIADA (19/12, el autor via DEMO: "me gustaria poder hacerle un zoom a las estampitas"): la misma
// estampita, grande y derecha, sobre el album apagado, con el nombre abajo. El dibujo va a un multiplo ENTERO de sus
// pixeles (NITIDO): ventana de 192 nativas = 4x las cartas (96 px), 2x los buques. Las fotos, enteras, en una apaisada.
const ZOOM = { cy: 117, ventana: 192, fotoW: 356, fotoH: 204, nombre: 245 };
function albumZoom(e, w) {
  ctx.fillStyle = 'rgba(3,6,9,0.86)'; ctx.fillRect(0, 0, NW, NH);
  const col = GRUPO_COL[e.grupo] || P.dim, im = e.foto && fotoImg(e.foto);
  if (im) {
    const iw = Math.min(ZOOM.fotoW, Math.round(ZOOM.fotoH * im.naturalWidth / im.naturalHeight)), ih = Math.round(iw * im.naturalHeight / im.naturalWidth), b = 9, hw = iw / 2 + b, hh = ih / 2 + b;
    ctx.save(); ctx.translate(NW / 2, ZOOM.cy);
    ctx.save(); ctx.translate(4, 5); trazoDentado(hw, hh, 11); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); ctx.restore();
    trazoDentado(hw, hh, 11); ctx.fillStyle = EST_PAPEL; ctx.fill();
    dibujarFoto(im, -iw / 2, -ih / 2, iw, ih, false, e.pixel);
    ctx.strokeStyle = 'rgba(80,70,50,0.55)'; ctx.lineWidth = 1; ctx.strokeRect(-iw / 2, -ih / 2, iw, ih);
    ctx.restore();
  } else {
    const s = 58, b = estBorde(e, s), z = ZOOM.ventana / (s - b * 2);
    estampita(e, NW / 2 - s / 2, ZOOM.cy - s / 2, s, false, col, 0, false, w.t, z);
  }
  ctx.textAlign = 'center'; ctx.fillStyle = col;
  const nombre = txCarta(e).name; letraQueEntra(nombre, menuFont, 13, 8, NW - 40); ctx.fillText(nombre, NW / 2, ZOOM.nombre);
  ctx.textAlign = 'left';
}
// LAS FIGURITAS COMO ESTAMPITAS (23/11, el autor: "a los cuadrados del album, hacelos ESTAMPITAS, fisicamente"). La
// descubierta es una estampita de papel PEGADA: borde blanco, el dibujo sobre el color de su grupo, un brillo de papel
// satinado en diagonal, la sombra y un poco torcida (cada una distinto, fijo por su lugar). La marcada se LEVANTA:
// derecha, mas grande y con mas sombra. La que falta es el HUECO IMPRESO del album: punteado, con su numero y el «?».
const EST_PAPEL = '#f2efe6', EST_BORDE = 2.6;
const estBorde = (e, s) => (EST_METAL[e.nivel || 0] ? Math.max(EST_BORDE, s * 0.075) : EST_BORDE);
/** EL METAL DE LAS MEJORAS (25/11, el autor: "normal, plata y oro, con mas remaches"): `e.nivel` de data/album.js. */
const EST_METAL = [null,
  { claro: '#eef2f4', medio: '#b9c2c7', oscuro: '#6d777d', remache: '#ffffff' },
  { claro: '#fff0b8', medio: '#e3b54a', oscuro: '#8a5f17', remache: '#fffbe6' }];
/** EL CONTORNO DENTADO de la estampita ("con borde recortado blanco", 23/11): un cuadrado de lado 2h centrado en 0 con
 *  los mordiscos del troquel (medios circulos hacia adentro) a lo largo de los cuatro lados. (`hy`: apaisada) */
/** EL ID HECHO NUMERO (fijo por estampita): de aca salen la cinta, el borde y el giro del detalle del album. */
const hashId = id => [...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** EL BORDE DE LA ESTAMPITA DEL DETALLE (21/12, el autor via DEMO: "bordes de estampitas irregulares a veces entre ellas, diferentes,
 *  quiza rotas algunas o recortadas"): lo pone estampita() mientras dibuja la del detalle; null = el troquelado parejo de siempre.
 *  { tipo: 'dentado' | 'irregular' | 'rota', sem, lado } */
let BORDE_EST = null;
function bordeDe(id) {
  const h = hashId(id), v = (h >>> 7) % 6;
  // (sin las recortadas a tijera: "estampitas rectas no me copa me parece")
  return { tipo: ['dentado', 'dentado', 'irregular', 'rota', 'dentado', 'irregular'][v], sem: h, lado: (h >>> 11) % 4 };
}
function trazoDentado(hx, hy = hx, diente = 4.2, g = ctx) {
  const B = BORDE_EST;
  let sem = B ? B.sem : 0;
  const rnd = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; };
  g.beginPath();
  g.moveTo(-hx, -hy);
  for (let lado = 0; lado < 4; lado++) {
    const h = lado % 2 ? hy : hx, v = lado % 2 ? hx : hy, n = Math.max(4, Math.round(h * 2 / diente)), d = h * 2 / n, r = d * 0.28;
    if (B && B.tipo === 'rota' && lado === B.lado) {   // ROTA DE UN COSTADO: el papel arrancado, a los tirones y hacia adentro
      for (let u = -h; u < h; u += 1.6) g.lineTo(u, -v + 0.4 + rnd() * 2.2 + (rnd() < 0.2 ? 1.4 : 0));
    } else {
      for (let k = 0; k < n; k++) {
        const irr = B && B.tipo === 'irregular', c = -h + d * (k + 0.5) + (irr ? (rnd() - 0.5) * d * 0.35 : 0), rr = irr ? d * (0.16 + rnd() * 0.22) : r;
        g.lineTo(c - rr, -v); g.arc(c, -v, rr, Math.PI, 0, true);
      }
    }
    g.lineTo(h, -v);
    g.rotate(Math.PI / 2);
  }
  g.closePath();
}
/** LA ESTAMPITA EN BLANCO (el detalle de un hueco sin destapar): el mismo papel troquelado, apagado, y un ? en la ventana. */
function estampitaVacia(x, y, s) {
  const h = s / 2, b = EST_BORDE, iw = s - b * 2;
  ctx.save(); ctx.translate(x + h, y + h);
  ctx.save(); ctx.translate(1.2, 1.4); trazoDentado(h); ctx.fillStyle = 'rgba(60,45,25,0.35)'; ctx.fill(); ctx.restore();
  ctx.save(); trazoDentado(h); ctx.fillStyle = EST_PAPEL; ctx.fill(); ctx.restore();
  ctx.fillStyle = '#d9ccac'; ctx.fillRect(-h + b, -h + b, iw, iw);
  ctx.setLineDash([2, 2]); ctx.strokeStyle = '#a99c7e'; ctx.lineWidth = 0.8; ctx.strokeRect(-h + b + 1.5, -h + b + 1.5, iw - 3, iw - 3); ctx.setLineDash([]);
  ctx.textAlign = 'center'; ctx.fillStyle = '#a99c7e'; ctx.font = menuFont(iw * 0.6);
  ctx.fillText('?', 0, iw * 0.22);
  ctx.textAlign = 'left';
  ctx.restore();
}
function estampita(e, x, y, s, on, col, i, nueva, t, zoom = 0, pegadaHoja = false) {   // (`zoom`: la ampliada, derecha y a esa escala)
  // (`pegadaHoja`: "para darle mas realidad y realismo, y inclinadas pegadas distinto": la del detalle, con su giro y su borde)
  // (21/12, el autor: "Sí, también la grilla"): las chicas de la grilla llevan el mismo borde y el mismo giro que su detalle; la marcada
  // (levantada) y la ampliada, derechas
  const giro = pegadaHoja ? giroDe(e.id) : on || zoom ? 0 : giroDe(e.id), esc = zoom || (on ? 1.08 : 1), cx = x + s / 2, cy = y + s / 2;
  BORDE_EST = bordeDe(e.id);
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(giro); ctx.scale(esc, esc);
  const h = s / 2;
  // la sombra sobre la hoja del album (mas larga levantada), con el mismo dentado
  // (`pegadaHoja`, 21/12, el autor via DEMO: "hacele una sombra muy chica porqe la idea es qe no este suelta sino pegada"): la del
  // detalle, apenas un borde de 0,6 px y suave
  // (y "qe sea uniforme en toda la estampita como borde"): sin corrimiento, un trazo fino y suave por todo el dentado (la mitad de
  // adentro la tapa el papel: queda un borde de ~0,7 px parejo en los cuatro lados)
  if (pegadaHoja) { ctx.save(); trazoDentado(h); ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
  else { ctx.save(); ctx.translate(on ? 2.5 : 1.2, on ? 3 : 1.4); trazoDentado(h); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); ctx.restore(); }
  // el papel, troquelado — o, en las MEJORAS de plata y de oro, la chapa de ese metal, con su brillo en diagonal
  const met = EST_METAL[e.nivel || 0];
  ctx.save(); trazoDentado(h);
  if (met) {
    const gm = ctx.createLinearGradient(-h, -h, h, h);
    gm.addColorStop(0, met.claro); gm.addColorStop(0.45, met.medio); gm.addColorStop(0.55, met.claro); gm.addColorStop(1, met.oscuro);
    ctx.fillStyle = gm;
  } else ctx.fillStyle = EST_PAPEL;
  ctx.fill(); ctx.restore();
  // la ventana del dibujo: el oscuro de siempre con el color del grupo (el marco de metal es mas ancho: lleva remaches)
  const b = estBorde(e, s), iw = s - b * 2;
  ctx.fillStyle = '#34424a'; ctx.fillRect(-h + b, -h + b, iw, iw);
  ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.fillRect(-h + b, -h + b, iw, iw); ctx.globalAlpha = 1;
  if (zoom) {   // (a escala 1 otra vez, para caer justo en los pixeles de la pantalla)
    ctx.save(); ctx.scale(1 / zoom, 1 / zoom); NITIDO = ctx.getTransform().a || 1;
    albumIcono(e, 0, 0, iw * zoom); NITIDO = 0; ctx.restore();
  } else albumIcono(e, 0, 0, iw - 1);
  // el brillo del papel satinado: una franja diagonal suave
  ctx.save(); ctx.beginPath(); ctx.rect(-h + b, -h + b, iw, iw); ctx.clip();
  const fase = on || zoom ? ((t * 0.5) % 2) - 0.5 : 0.15;
  const g = ctx.createLinearGradient(-h + s * fase, -h, -h + s * (fase + 0.5), h);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.13)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-h, -h, s, s);
  ctx.restore();
  // el filo de la ventana (una linea apenas mas oscura) y, marcada, el contorno dentado en el acento
  ctx.strokeStyle = met ? met.oscuro : 'rgba(80,70,50,0.55)'; ctx.lineWidth = met ? 1 : 0.6; ctx.strokeRect(-h + b, -h + b, iw, iw);
  if (met) {
    // el ORO lleva el doble filo; los REMACHES van por el medio del marco: la plata en las esquinas y al medio, el oro
    // el doble (un punto oscuro con su brillo arriba a la izquierda)
    if (e.nivel >= 2) { ctx.strokeStyle = met.claro; ctx.lineWidth = 0.6; ctx.strokeRect(-h + b - 1.4, -h + b - 1.4, iw + 2.8, iw + 2.8); }
    const m = -h + b / 2, paso = e.nivel >= 2 ? 4 : 2, rr = Math.max(0.55, s * 0.016);
    for (let k = 0; k <= paso; k++) {
      const q = -h + b / 2 + (s - b) * k / paso;
      for (const [rx, ry] of [[q, m], [q, -m], [m, q], [-m, q]]) {
        ctx.fillStyle = met.oscuro; ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = met.remache; ctx.beginPath(); ctx.arc(rx - rr * 0.3, ry - rr * 0.3, rr * 0.55, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // LA MARCADA (21/12, el autor: "el borde rojo de seleccion es una banda, usemos amarillo rasante y qe sea un velo por encima de la
  // estampita y el borde mucho mas leve, qe el velo sea el qe te de indicio de seleccion"): un velo del amarillo del logo encima de
  // toda la estampita y un borde fino y suave del mismo amarillo
  if (on) {
    ctx.save(); trazoDentado(h); ctx.fillStyle = P.acento; ctx.globalAlpha = 0.3; ctx.fill(); ctx.restore();
    ctx.save(); trazoDentado(h + 0.4); ctx.strokeStyle = P.acento; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.6; ctx.stroke(); ctx.restore();
  }
  // NUEVA: la esquina roja, ahora como un triangulo sobre el papel
  if (nueva) { ctx.fillStyle = '#e8321e'; ctx.beginPath(); ctx.moveTo(h - 8, -h); ctx.lineTo(h, -h); ctx.lineTo(h, -h + 8); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  BORDE_EST = null;
}
/** El giro de la estampita del detalle: entre −3,6° y +3,6°, fijo por su id. */
const giroDe = id => (((hashId(id) >>> 13) % 7) - 3) * 0.021;
// EL AVISO DE ESTAMPITA (23/11, el autor: "las estampitas que aparezcan abajo a la derecha como los logros de Steam, y
// chiquito, y que sea el dibujo de estampita y al lado el nombre"): una placa chica que SUBE desde el borde de abajo a la
// derecha, la estampita de la grilla a la izquierda y el nombre al lado, y se va. (19/12, via DEMO, lo vio VISUALES: ahi tapaba los relojes y el
// PROXIMA ETAPA del tutorial: entra por el borde DERECHO, a la altura `a.y` que elige game.js, donde no hay nada.) Reloj propio (`ahora`, en segundos de
// performance.now): el juego puede estar pausado o en un menu y el aviso sigue su curso. Devuelve false cuando termino.
// REHECHO (22/12, el autor via DEMO, sobre la captura del aviso: "Emprolija un poco esto"): era una estampita minima adentro de tres cuadros (carton,
// dentado y ventana) en una placa lisa. Ahora es una tirita de papel (papel.js hojaPegada, sin cinta) y UNA estampita grande encima, apenas
// torcida, que asoma por los bordes como recien pegada; se despega del papel por su canto marron parejo, sin carton ni sombra (21/12: "la estampita
// se pierde con el mismo color del fondo", "quitale sombra", "que parece descentrada"). El color del grupo quedo en la ventana y en "Nueva estampita".
// `w` y `h`: la caja MAXIMA con lo que asoma (game.js le busca lugar); la placa se angosta al nombre.
export const AVISO_EST = { dur: 4.2, entra: 0.3, w: 92, h: 23, margen: 4 };
const AV = { placa: 17, s: 20.5, borde: 1.7, giro: 0.065, asoma: 3.5, aire: 4.5, chico: 4, nombre: 5.5, min: 4 };
/** De donde sale el dibujo de `e` para el aviso: { im, x, y, w, h, cubre, pixel }, recortado a lo pintado; null = todavia no cargo. */
function arteAviso(e) {
  if (e.foto) { const im = fotoImg(e.foto); return im && { im, x: 0, y: 0, w: im.naturalWidth, h: im.naturalHeight, cubre: true }; }
  const pl = e.plane && !e.sprite && !e.buque && !e.arte ? albumPlanes.find(p => p.key === e.plane) : null;
  const im = e.sprite ? (e.sprite.src.includes('/') ? hojaImg(e.sprite.src) : buqueImg(null, e.sprite.src)) : e.buque ? buqueImg(e.buque) : pl ? pl.img : CARTAS_IMG;
  if (!im || !im.complete || !im.naturalWidth) return null;
  let x = 0, y = 0, w = im.naturalWidth, h = im.naturalHeight;
  if (e.sprite) { w /= e.sprite.n; h /= e.sprite.filas || 1; x = w * e.sprite.fr; y = h * (e.sprite.fila || 0); }
  else if (e.buque) w /= 3;
  else if (!pl) { const q = cuadroIcono(Math.max(0, e.arte ? ICONOS.indexOf(e.arte) : iconoDe(e))); w = h = q.l; x = q.sx; y = q.sy; }
  const r = recorte(im, x, y, w, h);
  return { im: r.cv, x: r.x, y: r.y, w: r.w, h: r.h };
}
/** LA ESTAMPITA DEL AVISO, HORNEADA una vez (a `D` pixeles por unidad) y despues un solo drawImage. */
let avisoLienzo = null;
function estampitaAviso(e, D) {
  const clave = e.id + '|' + D;
  if (avisoLienzo && avisoLienzo.clave === clave) return avisoLienzo.c;
  const A = arteAviso(e), h = AV.s / 2, iw = AV.s - AV.borde * 2, lado = AV.s + 5;
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(lado * D);
  const g = c.getContext('2d'); g.scale(D, D); g.translate(lado / 2, lado / 2); g.rotate(hashId(e.id) & 1 ? AV.giro : -AV.giro);
  trazoDentado(h, h, 2.6, g); g.strokeStyle = 'rgba(66, 46, 24, 0.7)'; g.lineWidth = 0.9; g.lineJoin = 'round'; g.stroke();   // el canto, parejo en los cuatro lados
  trazoDentado(h, h, 2.6, g); g.fillStyle = '#fffdf7'; g.fill();
  g.beginPath(); g.rect(-iw / 2, -iw / 2, iw, iw); g.clip();
  g.fillStyle = '#34424a'; g.fillRect(-iw / 2, -iw / 2, iw, iw);
  g.globalAlpha = 0.3; g.fillStyle = GRUPO_TINTA[e.grupo] || UI.sello; g.fillRect(-iw / 2, -iw / 2, iw, iw); g.globalAlpha = 1;
  if (A) {   // la foto llena la ventana; el dibujo suelto entra entero, casi hasta el borde
    const k = A.cubre ? Math.max(iw / A.w, iw / A.h) : Math.min((iw - 1.2) / A.w, (iw - 1.2) / A.h), n = Math.max(1, Math.ceil(k * D));
    let im = A.im, sx = A.x, sy = A.y, sw = A.w, sh = A.h;
    if (n > 1) {   // agrandado: primero a un multiplo entero sin suavizar, y de ahi se achica (los pixeles quedan parejos)
      im = document.createElement('canvas'); im.width = sw * n; im.height = sh * n;
      const q = im.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(A.im, sx, sy, sw, sh, 0, 0, im.width, im.height); sx = sy = 0; sw = im.width; sh = im.height;
    }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, sx, sy, sw, sh, -A.w * k / 2, -A.h * k / 2, A.w * k, A.h * k);
    avisoLienzo = { clave, c };   // (sin el dibujo cargado no se guarda: el cuadro que viene lo vuelve a intentar)
  }
  return c;
}
export function drawEstampitaAviso(a, ahora, planes) {
  const t = ahora - a.t0, A = AVISO_EST;
  if (t < 0) return true;
  if (t > A.dur || (a.sale && ahora - a.sale > A.entra)) return false;
  if (planes && planes.length) albumPlanes = planes;
  const k = Math.max(0, Math.min(1, t / A.entra, (A.dur - t) / A.entra, a.sale ? 1 - (ahora - a.sale) / A.entra : 1)), e = 1 - (1 - k) * (1 - k);
  const rot = T('albumNuevo'), nombre = enMayus(txTexto(a.e.name));
  ctx.save(); ctx.scale(U, U);   // (los menus dibujan en nativas, 480x270; el aviso esta medido en la grilla de diseño)
  ctx.globalAlpha = Math.min(1, e * 1.4); ctx.textAlign = 'left';
  // el ancho, el del renglon mas largo, con tope: el nombre que no entra se achica
  const tMax = A.w - (AV.s + AV.aire * 2);
  ctx.font = labelFont(AV.chico); const w1 = ctx.measureText(rot).width;
  const px = letraQueEntra(nombre, menuFont, AV.nombre, AV.min, tMax), w2 = Math.min(tMax, ctx.measureText(nombre).width);
  const w = Math.ceil(AV.s + AV.aire * 2 + Math.max(w1, w2)), x = Math.round(W - (w + A.margen) * e), y = a.y + (A.h - AV.placa) / 2;
  ctx.save(); ctx.translate(x + AV.asoma, y);   // (trasladada: la hoja se hornea en 0, 0 y el horno sirve mientras entra y sale)
  hojaPegada(0, 0, w - AV.asoma, AV.placa, { id: 'aviso:' + a.e.id, k: 0.45, dobla: false, cintas: [] });   // (sin cinta, 22/12, el autor: "la cinta escoch al final no tiene sentido, quitalas de aca")
  ctx.restore();
  const D = ctx.getTransform().a || 1, im = estampitaAviso(a.e, D), l = im.width / D;
  ctx.drawImage(im, Math.round((x + AV.s / 2 - l / 2) * D) / D, Math.round((y + AV.placa / 2 - l / 2) * D) / D, l, l);
  // los dos renglones, un bloque centrado en la placa y con el mismo borde izquierdo
  const tx = x + AV.s + AV.aire, alto = AV.chico * 0.72 + 2.6 + px * 0.72, y1 = y + (AV.placa - alto) / 2 + AV.chico * 0.72;
  ctx.fillStyle = GRUPO_TINTA[a.e.grupo] || UI.sello; ctx.font = labelFont(AV.chico); ctx.fillText(rot, tx, y1);
  ctx.fillStyle = UI.tinta; ctx.font = menuFont(px); ctx.fillText(nombre, tx, y1 + 2.6 + px * 0.72, tMax);
  ctx.restore();
  return true;
}
function huecoAlbum(x, y, s, on, i, prox) {
  ctx.fillStyle = on ? '#e0d4b6' : '#e3d8bd'; ctx.fillRect(x, y, s, s);
  ctx.save();
  ctx.setLineDash([2, 2]); ctx.strokeStyle = on ? UI.sello : '#b3a688'; ctx.lineWidth = on ? 1.4 : 0.8;
  ctx.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3);
  ctx.restore();
  // (25/11, el autor: "numeros mas protagonistas, signo de pregunta opacidad baja y atras, numeros mas gordos"): el ? queda
  // de FONDO, grande y casi transparente, y el numero impreso del hueco pasa al centro, en negrita y claro
  ctx.textAlign = 'center';
  ctx.save();
  ctx.globalAlpha = on ? 0.22 : 0.1; ctx.fillStyle = on ? UI.sello : '#7d735f'; ctx.font = menuFont(s * 0.62);
  if (!prox) ctx.fillText('?', x + s / 2, y + s * 0.72);
  ctx.restore();
  if (prox) ctx.globalAlpha = 0.45;   // (21/12: PRÓXIMAMENTE — el lugar impreso, mas claro y sin el ?)
  ctx.fillStyle = on ? UI.sello : '#8f846c'; ctx.font = menuFont(s * 0.34);
  ctx.fillText(String(i + 1), x + s / 2, y + s * 0.62);   // (el numero impreso del hueco, como en un album de verdad)
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}
/** COMO SE RECORRE (22/11, el autor: "debe aclarar como recorrer el album, con que botones o teclas"): las teclas o los
 *  botones DIBUJADOS (render/glifos.js, como en CONTROLES) con su accion al lado, segun el mando que se esta usando. */
function albumPie(w, vista) {
  const pad = !!w.joy, pt = w.padTxt || (t => t), ok = glifos.glifosDe(pad ? pt('✕') : 'ENTER', pad);
  const partes = w.zoom && vista ? [
    [glifos.glifosDe(pad ? pt('cruceta ◄ · stick izq ←') : '← →', pad), T('albumPieRecorrer')],
    [ok, T('albumPieCerrar')],
  ] : [
    [glifos.glifosDe(pad ? pt('cruceta ◄ · stick izq ←') : '↑ ↓ ← →', pad), T('albumPieRecorrer')],
    [glifos.glifosDe(pad ? pt('L1 R1') : 'Q E', pad), T('albumPieSeccion')],
    [ok, T('albumPieAmpliar'), !vista],   // (tapada, no se amplia: apagado, sin correr a los demas)
    [glifos.glifosDe(pad ? pt('◯') : 'ESC', pad), T('albumPieVolver')],
  ];
  const H_ = 10, AIRE = 4, ENTRE = 14;
  ctx.font = menuFont(8.5);
  const ancho = partes.reduce((a, [g, t]) => a + glifos.medir(g, H_) + AIRE + ctx.measureText(t).width, 0) + ENTRE * (partes.length - 1);
  let x = Math.round(NW / 2 - ancho / 2);
  const y = NH - 15;
  for (const [g, t, off] of partes) {
    ctx.globalAlpha = off ? 0.3 : 1;
    x += glifos.dibujar(g, x, y, H_, w.t, P.body) + AIRE;
    ctx.fillStyle = P.dim; ctx.font = menuFont(8.5); ctx.textAlign = 'left';
    ctx.fillText(t, x, y + H_ - 2); ctx.globalAlpha = 1;
    x += ctx.measureText(t).width + ENTRE;
  }
}
/** El dibujo de una figurita centrado en (cx, cy) en un cuadrado de `lado`: la carta, su arte; el tema, el icono del tablero. */
let albumPlanes = [];
// EL BARCO HORNEADO (22/11, el autor: "poner el barco que ya tenemos horneado", "que gracia tiene un icono asi gigante"):
// la hoja de costado de cada clase (assets/world/enemies/buque_<clase>.png, tres cuadros de 240x72): el primero
const BUQUE_IMG = {};
// RECORTADO A LO QUE SE VE (las hojas traen mucho aire transparente: el Harrier de frente quedaba un punto). Se calcula
// una vez por cuadro y se guarda; mientras la imagen no cargo, null.
const RECORTES = new Map();
function recorte(im, sx, sy, sw, sh) {
  const k = im.src + '|' + sx + '|' + sy;
  let c = RECORTES.get(k);
  if (c) return c;
  const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh;
  const g = cv.getContext('2d'); g.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
  const d = g.getImageData(0, 0, sw, sh).data;
  let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = sw - 1; y1 = sh - 1; }
  c = { cv, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  RECORTES.set(k, c);
  return c;
}
/** EL DIBUJO NITIDO (la estampita ampliada): px de pantalla por unidad, o 0. Agranda a un multiplo ENTERO, sin suavizar; si el
 *  dibujo es mas grande que el hueco (las ilustraciones de los aviones), lo achica suavizado para no romper los trazos. */
let NITIDO = 0;
function pegarNitido(im, sx, sy, sw, sh, cx, cy, lado) {
  const D = NITIDO, cabe = Math.min(lado * D / sw, lado * D / sh), k = cabe >= 1 ? Math.floor(cabe + 1e-6) : cabe * 0.96;
  const w = Math.round(sw * k), h = Math.round(sh * k), suave = ctx.imageSmoothingEnabled, q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingEnabled = k < 1; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, sx, sy, sw, sh, Math.round(cx * D - w / 2) / D, Math.round(cy * D - h / 2) / D, w / D, h / D);
  ctx.imageSmoothingEnabled = suave; ctx.imageSmoothingQuality = q;
}
/** Dibuja el cuadro (sx, sy, sw, sh) de `im` recortado a lo visible, entero adentro de `lado` x `lado` centrado en (cx, cy). */
function dibujarRecortado(im, sx, sy, sw, sh, cx, cy, lado) {
  const r = recorte(im, sx, sy, sw, sh); if (NITIDO) return pegarNitido(r.cv, r.x, r.y, r.w, r.h, cx, cy, lado);
  const k = Math.min((lado - 2) / r.w, (lado - 2) / r.h), w = r.w * k, h = r.h * k;
  const suave = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;   // (pixel art: sin borronear al agrandar)
  ctx.drawImage(r.cv, r.x, r.y, r.w, r.h, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
  ctx.imageSmoothingEnabled = suave;
}
const hojaImg = ruta => { let im = BUQUE_IMG[ruta]; if (!im) { im = BUQUE_IMG[ruta] = new Image(); im.src = '../assets/' + ruta + '.png'; } return im.complete && im.naturalWidth ? im : null; };
const buqueImg = (c, hoja) => { const n = hoja || 'buque_' + c; let im = BUQUE_IMG[n]; if (!im) { im = BUQUE_IMG[n] = new Image(); im.src = '../assets/world/enemies/' + n + '.png'; } return im.complete && im.naturalWidth ? im : null; };
// LAS LAMINAS DE LAS CABINAS (27/11, data/album.js `foto`): una imagen grande de assets/ui/, recortada al centro
const fotoImg = ruta => { let im = BUQUE_IMG[ruta]; if (!im) { im = BUQUE_IMG[ruta] = new Image(); im.src = '../assets/' + ruta; } return im.complete && im.naturalWidth ? im : null; };
function dibujarFoto(im, x, y, w, h, cubrir, pixel) {
  const iw = im.naturalWidth, ih = im.naturalHeight;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (cubrir) { const k = Math.max(w / iw, h / ih); sw = w / k; sh = h / k; sx = (iw - sw) / 2; sy = (ih - sh) / 2; }
  const suave = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = !(pixel && w >= iw);   // (una lamina grande achicada: sin dientes; un pixel art agrandado, sin borronear)
  ctx.drawImage(im, sx, sy, sw, sh, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.imageSmoothingEnabled = suave;
}
export function albumIcono(e, cx, cy, lado) {   // (exportada, 18/12: tools/logros_iconos.html hornea los iconos de los LOGROS DE STEAM)
  if (e.foto) { const im = fotoImg(e.foto); if (im) dibujarFoto(im, cx - lado / 2, cy - lado / 2, lado, lado, true, e.pixel); return; }
  // LOS DIBUJOS DE VERDAD, nunca el icono del tablero agrandado: el buque horneado, la ilustracion del avion (tambien
  // la de la mision: el avion con que se volo) o el arte de una carta (los temas lo toman prestado con `arte`)
  if (e.sprite) {
    // (`src` con carpeta: otra hoja de assets/, como el Sidewinder de la estampita, assets/ammo/aim9_album.png)
    const im = e.sprite.src.includes('/') ? hojaImg(e.sprite.src) : buqueImg(null, e.sprite.src); if (!im) return;
    const fw = im.naturalWidth / e.sprite.n, fh = im.naturalHeight / (e.sprite.filas || 1);
    dibujarRecortado(im, fw * e.sprite.fr, fh * (e.sprite.fila || 0), fw, fh, cx, cy, lado);
    return;
  }
  if (e.buque) {
    const im = buqueImg(e.buque); if (!im) return;
    dibujarRecortado(im, 0, 0, im.naturalWidth / 3, im.naturalHeight, cx, cy, lado);   // (de costado: entra a lo ancho)
    return;
  }
  if (e.arte) {
    if (!(CARTAS_IMG.complete && CARTAS_IMG.naturalWidth)) return;
    const { sx, sy, l } = cuadroIcono(Math.max(0, ICONOS.indexOf(e.arte)));
    if (NITIDO) return pegarNitido(CARTAS_IMG, sx, sy, l, l, cx, cy, lado);
    ctx.drawImage(CARTAS_IMG, sx, sy, l, l, Math.round(cx - lado / 2), Math.round(cy - lado / 2), lado, lado);
    return;
  }
  if (e.plane) {
    // el avion: su ilustracion del selector, entera y centrada (mas ancha que alta)
    const pl = albumPlanes.find(p => p.key === e.plane);
    if (!pl || !pl.ready || !pl.img) return;
    if (!pl.img.naturalWidth) return;
    dibujarRecortado(pl.img, 0, 0, pl.img.naturalWidth, pl.img.naturalHeight, cx, cy, lado);
    return;
  }
  if (e.tipo === 'carta') {
    if (NITIDO) { const { sx, sy, l } = cuadroIcono(iconoDe(e)); if (CARTAS_IMG.complete && CARTAS_IMG.naturalWidth) pegarNitido(CARTAS_IMG, sx, sy, l, l, cx, cy, lado); return; }
    dibujoCarta(e, Math.round(cx - lado / 2), Math.round(cy - lado / 2), lado);
  } else {
    ctx.save(); ctx.translate(cx, cy); const k = lado / 10; ctx.scale(k, k);
    iconoEn(0, 0, e.icono, '#e8eef0'); ctx.restore();
  }
}
/** LA ESTAMPITA NO ES LA CARTA (13/12, el autor via MARKETING: "esto ya es la estampita, no la carta"): en el album, lo que
 *  hace va sin las teclas — "(Z / □)", "(H / círculo)", "(J)"… —; lo que no es tecla adentro del parentesis se queda
 *  ("(Q+E / L1+R1, cayendo)" → "(cayendo)"). El banco de la corrida las sigue mostrando tal cual */
const TECLA_RE = /^(?:[A-ZÑ]|[A-Z]\+[A-Z]|[LR][123]|[LR][BT]|[LR][12]\+[LR][12]|ENTER|ESPACIO|SPACE|SHIFT|TAB|ESC|□|○|△|✕|◯|c[ií]rculo|cuadrado|tri[aá]ngulo|equis|circle|square|triangle|cross|[↑↓←→])$/i;
export function sinTeclas(s) {
  return String(s || '').replace(/\s*\(([^()]*)\)/g, (m, dentro) => {
    const partes = dentro.split(',').map(x => x.trim()).filter(x => !x.split(/\s*[\/+]\s*|\s+/).filter(Boolean).every(t => TECLA_RE.test(t)));
    return partes.length === dentro.split(',').length ? m : partes.length ? ' (' + partes.join(', ') + ')' : '';
  });
}
/** …Y SIN LO MECANICO (13/12, el autor via MARKETING: "en la estampita no te importa cuántos usos"; "es una estampita que
 *  dice qué es en el juego y qué referencia a la realidad"): fuera las frases de cuantos usos y de cuando se ofrece. La
 *  carta del banco las sigue diciendo */
const META_RE = /\s*(?:Se gasta una vez|Solo se ofrece [^.]*|Used once|Only offered [^.]*)\./g;
export const sinMeta = s => String(s || '').replace(META_RE, '').trim();
function drawAlbumDetalle(e, visto, w) {
  if (!e) return;
  e = txCarta(e);
  const { px: x, py: y, pw, ph } = ALB, col = GRUPO_TINTA[e.grupo] || UI.tintaBaja;
  ctx.fillStyle = visto ? col : UI.renglon; ctx.fillRect(x + 8, y + 18.5, pw - 16, 1);
  const pad = 8, ancho = pw - pad * 2;
  // (25/11, el autor: "rellena esto con una estampita con signo de pregunta y espacios vacios"): sin destapar, el detalle
  // tiene la MISMA forma que el destapado —el nombre, la estampita, lo que hace y la historia— pero vacio: la estampita
  // en blanco con un ?, y renglones grises donde iria el texto. Lo que dice como destaparla va al lado de la estampita
  if (!visto) {
    const gris = '#d3c6a6', barra = (bx, by, bw2) => { ctx.fillStyle = gris; ctx.fillRect(Math.round(bx), Math.round(by), Math.round(bw2), 4); };
    ctx.textAlign = 'right'; ctx.fillStyle = '#a99c7e'; ctx.font = menuFont(11);
    if (e.prox) letraQueEntra(e.name, menuFont, 11, 6.5, pw - pad * 2 - 4);   // (la que viene se nombra; su historia, recien al ganarla)
    ctx.fillText(e.prox ? e.name : '? ? ?', x + pw - pad - 4, y + 14);
    ctx.textAlign = 'left';
    const ay = y + 24, A = 58;
    estampitaVacia(x + pad, ay, A);
    const tx = x + pad + A + 6, tw = pw - pad * 2 - A - 6;
    ctx.font = cartaFont(); ctx.fillStyle = UI.tintaBaja;
    let yy = ay + 10;
    if (e.prox) { ctx.font = menuFont(8); ctx.fillStyle = UI.sello; ctx.fillText(T('albumProx'), tx, yy); yy += 11; ctx.font = cartaFont(); ctx.fillStyle = UI.tintaBaja;
      if (txTexto(e.dato)) { ctx.fillText(txTexto(e.dato), tx, yy, tw); yy += 11; } }
    // (lo que todavia no se puede volar no dice como ganarlo: solo PRÓXIMAMENTE)
    if (!e.prox || e.tipo === 'mision') for (const l of lineasDe(T(e.prox && e.tipo === 'mision' ? 'albumProxTxt' : { tema: 'albumBloqTema', avion: 'albumBloqAvion', buque: 'albumBloqBuque', mision: 'albumBloqMision', fauna: 'albumBloqFauna' }[e.tipo] || 'albumBloqCarta'), tw)) { ctx.fillText(l, tx, yy); yy += 11; }
    yy += 4;
    ctx.fillStyle = '#e0d4b6'; ctx.fillRect(tx, yy, 18, 18); ctx.strokeStyle = gris; ctx.strokeRect(tx + 0.5, yy + 0.5, 17, 17);   // la carita
    barra(tx + 22, yy + 3, tw * 0.62); barra(tx + 22, yy + 10, tw * 0.45);
    yy = ay + A + 12;
    const titulo = t => { ctx.fillStyle = '#a99c7e'; ctx.font = labelFont(6.5); ctx.fillText(t, x + pad, yy); const tw2 = ctx.measureText(t).width;
      ctx.globalAlpha = 0.25; ctx.fillRect(x + pad + tw2 + 4, yy - 3, ancho - tw2 - 4, 1); ctx.globalAlpha = 1; yy += 8; };
    titulo(T('banco_que'));
    for (const f of [1, 0.94, 0.58]) { barra(x + pad, yy - 3, ancho * f); yy += 9; }
    yy += 3; barra(x + pw / 2 - ancho * 0.2, yy - 4, ancho * 0.4); yy += 11;   // el dato
    titulo(T('banco_1982'));
    for (const f of [1, 0.97, 0.9, 0.66]) { if (yy > y + ph - 6) break; barra(x + pad, yy - 3, ancho * f); yy += 9; }
    return;
  }
  // la cabecera: el icono del grupo y el nombre
  // (alineado a la DERECHA: arriba al centro de la pantalla flota el boton de musica del lobby y tapaba el nombre)
  iconoGrupo(e.grupo || 'armas', x + pw - pad - 4, y + 10, col);
  // (21/12, el autor via DEMO: "va en la letra q usas en 'BASE AEREA...'"): la del rotulo del despegue (hud.js drawRotuloDespegue)
  ctx.textAlign = 'right'; ctx.fillStyle = col; ctx.font = filaFont(11); ctx.letterSpacing = '1px';
  ctx.fillText(e.name, x + pw - pad - 12, y + 14, pw - pad * 2 - 60);
  ctx.letterSpacing = '0px'; ctx.textAlign = 'left';
  // el dibujo, y a su derecha lo que hace en una linea y la frase con la carita
  const ay = y + 24, A = 58;
  // (23/11, el autor: "la estampita debe estar en el detalle tambien"): la misma estampita de la grilla, en grande
  estampita(e, x + pad, ay, A, false, col, w.sel, false, w.t, 0, true);
  // PEGADA A LA HOJA (21/12, el autor via DEMO: "la estampita ponele una cinta como estan hechos los items de menus y demas",
  // "desde arriba a la izquierda, y sino quitale al sombra, a algunas agregale cinta a otras quitale la sombra", "o hacele una sombra
  // muy chica"): segun la estampita —fijo por su id—, una cinta ancha de hojaPegada en la esquina de arriba a la izquierda, o
  // ninguna; las dos con la sombra chica de `pegadaHoja`
  // (y "variá las cintas en los extremos o en otros costados en diferentes estampitas"): con cinta, el lugar tambien sale del id —
  // una de las 4 esquinas, el medio de un costado (cruzando el borde) o dos esquinas opuestas—, con un poco de giro
  // (y "tanto la cinta como las estampitas": la cinta va donde quedo la esquina con la estampita girada, pero con su propio angulo)
  { const h = hashId(e.id);
    if (h % 2) {
      const x0 = x + pad, g = (((h >>> 5) % 7) - 3) * 0.05, m = 2.5;
      const P = { tl: [x0 + m, ay + m, -0.75], tr: [x0 + A - m, ay + m, 0.75], br: [x0 + A - m, ay + A - m, -0.75], bl: [x0 + m, ay + A - m, 0.75],
        t: [x0 + A / 2, ay + 1, Math.PI / 2], b: [x0 + A / 2, ay + A - 1, Math.PI / 2], l: [x0 + 1, ay + A / 2, 0], r: [x0 + A - 1, ay + A / 2, 0] };
      const LUGARES = [['tl'], ['tr'], ['br'], ['bl'], ['t'], ['b'], ['l'], ['r'], ['tl', 'br'], ['tr', 'bl']];
      const gi = giroDe(e.id), ccx = x0 + A / 2, ccy = ay + A / 2, co = Math.cos(gi), si = Math.sin(gi);
      LUGARES[(h >>> 1) % LUGARES.length].forEach((k, i) => { const dx = P[k][0] - ccx, dy = P[k][1] - ccy;
        cintaAncha(ccx + dx * co - dy * si, ccy + dx * si + dy * co, P[k][2] + (i ? -g : g), 2 / 3); });
    } }
  const tx = x + pad + A + 6, tw = pw - pad * 2 - A - 6;
  // (21/12, el autor via DEMO: "y arriba en la descripcion del objeto tambien"): a maquina y mas chica, como QUE HACE
  ctx.fillStyle = UI.tinta; ctx.font = fuenteCruda('SpecialElite', 7.5);
  let yy = ay + 10;
  for (const l of lineasDe(sinTeclas(descPlano(e.desc, txDato)), tw)) { ctx.fillText(l, tx, yy); yy += 9.5; }
  const yArriba = yy;   // (donde termina la descripcion, arriba a la derecha)
  // LA FRASE CON LA CARITA (las cartas), ABAJO A LA DERECHA Y CON COMILLAS " " (21/12, el autor: "<< esto no son comillas, \" ESO SON COMILLAS"; antes, el autor: "los dialogos los podemos bajar anes de
  // juan", y despues "dialogos de los personajes abajo a la deercha con comillas"): lo ultimo de la hoja, alineada a la derecha con la
  // cara a su derecha. Se mide antes (`fraseH`) para que la historia le deje el lugar
  const caraF = e.quote && caraDe(e.id), CF = 18;
  let fraseL = [], fraseH = 0;
  if (caraF) {
    ctx.font = cartaFontDialogo();
    fraseL = lineasDe('"' + String(e.quote).trim() + '"', ancho * 0.8 - CF - 4).slice(0, 3);
    fraseH = Math.max(CF, 6 + (fraseL.length - 1) * DLG_FILA + 3);
  }
  const frase = () => {
    if (!caraF) return;
    const img = retrato(caraF), xF = x + pw - pad - CF, yF = y + ph - 8 - fraseH;
    ctx.fillStyle = '#0d1319'; ctx.fillRect(xF, yF, CF, CF);
    if (img) ctx.drawImage(img, xF, yF, CF, CF);
    ctx.globalAlpha = 0.7; ctx.strokeStyle = UI.sello; ctx.strokeRect(xF + 0.5, yF + 0.5, CF - 1, CF - 1); ctx.globalAlpha = 1;
    ctx.font = cartaFontDialogo(); ctx.fillStyle = UI.tintaBaja; ctx.textAlign = 'right';
    fraseL.forEach((l, i) => ctx.fillText(l, xF - 4, yF + 6 + i * DLG_FILA));
    ctx.textAlign = 'left';
  };
  // LO QUE SE APRENDE: que hace, el dato y la historia (data/cartas_lee.js para las cartas; data/album.js los temas)
  const L = txLee(e.tipo === 'carta' ? (w.lee && w.lee(e.id)) : e);
  // los rotulos de cada seccion: la carta y el tema dicen QUE HACE / EN 1982; el avion, el buque y la salida, lo suyo
  const ROT = { avion: ['albumRotGuerra', 'albumRotFicha'], buque: ['albumRotBuque', 'albumRotPaso'], mision: ['albumRotSalida', 'albumRotContexto'], fauna: ['albumRotJuego', 'albumRotIslas'] }[e.tipo];
  // QUE HACE SUBE AL LADO DE LA ESTAMPITA (21/12, el autor: "hay demasiado espacio arriba, pongamos el titulo como esta y un salto
  // de linea y el QUE HACE debajo cubriendo alrededor de toda la estampita"): si al lado del dibujo entra el rotulo y un renglon,
  // arranca ahi, angosto, y cuando pasa el pie de la estampita sigue del ancho entero; si no entra, abajo como antes
  const pie = ay + A + 6;
  const alLado = yArriba + 4 + 9 + 8 <= pie + 2;
  yy = alLado ? yArriba + 4 : ay + A + 12;
  if (!L) return;
  // (21/12: las salidas que vienen todavia no tienen su texto: el dibujo, la fecha y PRÓXIMAMENTE)
  if (e.prox && !txTexto(e.que)) { ctx.fillStyle = UI.sello; ctx.font = menuFont(8); ctx.fillText(T('albumProx'), tx, yy + 4); return; }
  const titulo = (t, x0 = x + pad, w0 = ancho) => { ctx.fillStyle = UI.tintaBaja; ctx.font = labelFont(6.5); ctx.fillText(t, x0, yy); const tw2 = ctx.measureText(t).width;
    ctx.globalAlpha = 0.35; ctx.fillRect(x0 + tw2 + 4, yy - 3, w0 - tw2 - 4, 1); ctx.globalAlpha = 1; yy += 9; };
  // (21/12, el autor via DEMO: "arriba en QUE HACE es maquina de escribir tambien mas chica"): el texto de QUE HACE, a maquina
  ctx.fillStyle = UI.tinta; ctx.font = fuenteCruda('SpecialElite', 6.5);
  // EL DATO, MARCADO EN EL TEXTO (21/12, data/album_marcas.js): si el trozo esta en lo que se muestra, va en negrita roja ahi
  // adentro y la linea roja del dato no sale; si no (otro idioma, o sin marca), la linea como antes
  const mk = MARCAS[e.marca || e.id], queTxt = sinMeta(sinTeclas(L.que)).replace(/\s+/g, ' '), hisTxt = String(L.historia || '').replace(/\s+/g, ' ');
  const marcaQ = mk && mk[0] === 'q' && queTxt.includes(mk[1]) ? mk[1] : null, marcaH = mk && mk[0] === 'h' && hisTxt.includes(mk[1]) ? mk[1] : null;
  // (los renglones que todavia caen al lado del dibujo van en la columna de la derecha; los de abajo, del ancho entero)
  // (21/12, el autor via DEMO: "separacion entre secciones … para darle mas aire a los textos"): renglones de 9 (antes 8), y SIN
  // VIUDAS: si al lado del dibujo arranca y abajo queda una sola palabrita suelta ("lluvia."), todo el QUE HACE va abajo del dibujo,
  // del ancho entero
  const PQ = 9;
  let bajo = !alLado;
  const alDibujo = y0 => !bajo && y0 - 6 < ay + A;
  const partir = y0 => { const r = []; let line = '', yq = y0;
    for (const wd of queTxt.split(' ')) {
      const prueba = line ? line + ' ' + wd : wd, wMax = alDibujo(yq) ? tw : ancho;
      if (line && ctx.measureText(prueba).width > wMax) { r.push({ t: line, y: yq }); line = wd; yq += PQ; } else line = prueba;
    }
    if (line) r.push({ t: line, y: yq });
    return r; };
  let qL = partir(yy + 9);
  if (!bajo) { const abajo = qL.filter(l => !alDibujo(l.y));
    if (e.tipo !== 'mision' && abajo.length === 1 && qL.length > 1 && ctx.measureText(abajo[0].t).width < ancho * 0.4) { bajo = true; yy = pie + 4; qL = partir(yy + 9); } }
  { const f = ctx.font; if (bajo) titulo(T(ROT ? ROT[0] : 'banco_que')); else titulo(T(ROT ? ROT[0] : 'banco_que'), tx, tw); ctx.font = f; ctx.fillStyle = UI.tinta; }
  tramosMarca(qL.map(l => l.t), queTxt, marcaQ).forEach((tr, i) => { const ql = qL[i]; lineaMarcada(tr, alDibujo(ql.y) ? tx : x + pad, ql.y, (t, tx2, ty, on) => {
    ctx.fillStyle = on ? UI.sello : UI.tinta; ctx.fillText(t, tx2, ty); if (on) ctx.fillText(t, tx2 + 0.35, ty); }); });
  yy = qL.length ? qL[qL.length - 1].y + PQ : yy;
  if (yy < pie + 4) yy = pie + 4;   // (lo que sigue, ya abajo del dibujo)
  yy += 7;   // (el aire entre secciones: ~un renglon en blanco)
  ctx.fillStyle = UI.tinta;
  if (L.dato && !marcaQ && !marcaH && e.tipo !== 'mision') {   // (las salidas ya dicen la fecha arriba, al lado del dibujo: dos veces no)
    yy += 4; ctx.fillStyle = UI.sello; ctx.font = menuFont(9); ctx.textAlign = 'center'; ctx.fillText(L.dato, x + pw / 2, yy, ancho); ctx.textAlign = 'left'; yy += 10; }
  titulo(T(ROT ? ROT[1] : e.grupo === 'piruetas' ? 'banco_aire' : 'banco_1982'));
  ctx.fillStyle = UI.tinta; ctx.font = cartaFontChica();
  // QUE ENTRE ENTERA (13/12, via MARKETING: en CHAFITAS se cortaba en "Las tiras salían de 7"): si no alcanza el lugar, la
  // letra baja un punto y los renglones se aprietan hasta entrar (nunca menos de 7,5 px)
  // (18/12, via DEMO) LA HISTORIA LA CUENTA JUAN (data/juan_notas.js: quien si y quien no): su cara a la izquierda, y el texto la
  // rodea. QUE ENTRE ENTERA (13/12, via MARKETING) Y CON AIRE ABAJO (18/12: CHAFITAS quedaba apoyada en el borde): se prueban
  // [letra, paso, cara] de mayor a menor hasta que entra (n renglones entran si (n − 1)·paso ≤ lo que queda: el primero va en `yy`)
  const conJuan = cuentaJuan(e), tope = y + ph - (e.tipo === 'mision' ? 3 : 8) - (fraseH ? fraseH + 12 : 0);   // (las salidas, como estaban: con mas aire se desplazarian mas)
  let hl, paso, JL, jd = { n: 0, dy: 0 };
  for (const [fs, p, c] of [[8, 10, 24], [8, 9, 24], [7.5, 8.5, 24], [7, 8, 22], [7, 7.5, 20], ...(conJuan ? [[6.5, 7, 18]] : [])]) {
    // (21/12, el autor via DEMO: "JUAN es LO QUE DICE JUAN… siempre qe habla juan esta con handrwiting"): lo que cuenta Juan, con su
    // letra y a lapiz (la Caveat, en el mismo cuerpo, sale mas chica que la Josefin); lo que no cuenta el, como estaba
    ctx.font = conJuan ? juanFont(fs) : uiFont('JosefinSans', fs, ''); paso = p; JL = conJuan ? c : 0;
    jd = JL ? juanAlLado(JL, paso, 6) : { n: 0, dy: 0 };
    hl = JL ? renglonesJuan(hisTxt, ancho, JL, jd.n) : lineasDe(hisTxt, ancho).map(t => ({ t, dx: 0 }));
    if ((hl.length - 1) * paso + (hl.length > jd.n ? jd.dy : 0) <= tope - yy) break;
  }
  // …Y SI NI ASI ENTRA (13/12: las salidas largas del libro — r6 pide 19 renglones), SE DESPLAZA SOLA: arranca quieta,
  // sube despacio hasta mostrar el ultimo renglon, espera y vuelve arriba. Sin teclas nuevas: el album ya usa todas las
  // flechas para recorrer la grilla. El reloj arranca cada vez que se marca otra estampita.
  const cabe = Math.floor((tope - yy - (hl.length > jd.n ? Math.max(0, jd.dy) : 0)) / paso + 1e-6) + 1;
  let off = 0;
  if (hl.length > cabe) {
    if (ALBUM_INFO.id !== e.id) ALBUM_DESPL.t0 = w.t;
    const sobra = (hl.length - cabe) * paso, quieto = 2.5, vel = 6, viaje = sobra / vel, ciclo = quieto * 2 + viaje;
    const u = ((w.t - ALBUM_DESPL.t0) % ciclo + ciclo) % ciclo;
    off = u < quieto ? 0 : u < quieto + viaje ? (u - quieto) * vel : sobra;
    ctx.save(); ctx.beginPath(); ctx.rect(x, yy - paso + 1, pw, tope - yy + paso + 1); ctx.clip();
  }
  let dibujados = 0;
  const hTr = tramosMarca(hl.map(l => l.t), hisTxt, marcaH);
  for (let i = 0; i < hl.length; i++) {
    const ly = yy + i * paso - off + (i >= jd.n ? jd.dy : 0);   // (21/12: los de abajo de Juan, a AIRE de su nombre)
    if (ly > tope + 1e-6) break;
    if (ly < yy - paso + 1) continue;
    lineaMarcada(hTr[i], x + pad + hl[i].dx, ly, (t, tx2, ty, on) => {
      if (JL) { lapiz(t, tx2, ty, on ? UI.sello : null, i + t.length); if (on) lapiz(t, tx2 + 0.35, ty, UI.sello, i + t.length); }
      else { ctx.fillStyle = on ? UI.sello : UI.tinta; ctx.fillText(t, tx2, ty); if (on) ctx.fillText(t, tx2 + 0.35, ty); }
    });
    ctx.fillStyle = UI.tinta;
    dibujados++;
  }
  if (JL) caraJuan(x + pad, yy - 6 - off, JL, UI.sello);
  if (hl.length > cabe) ctx.restore();
  frase();
  ALBUM_INFO.id = e.id; ALBUM_INFO.renglones = hl.length; ALBUM_INFO.paso = paso;
  ALBUM_INFO.cortados = hl.length > cabe ? 0 : hl.length - dibujados;   // (desplazandose, todo se llega a leer)
  ALBUM_INFO.desplaza = hl.length > cabe; ALBUM_INFO.juan = JL; ALBUM_INFO.aire = y + ph - (yy + (hl.length - 1) * paso);
}
/** Los renglones `lineas` (partidos de `txt` por espacios) en tramos [texto, marcado]: marcado lo que cae dentro de `marca`. */
function tramosMarca(lineas, txt, marca) {
  const s0 = marca ? txt.indexOf(marca) : -1, s1 = s0 + (marca ? marca.length : 0); let pos = 0;
  return lineas.map(l => {
    const a = txt.indexOf(l, pos); if (a >= 0) pos = a + l.length;
    if (s0 < 0 || a < 0 || s1 <= a || s0 >= a + l.length) return [[l, false]];
    const i0 = Math.max(0, s0 - a), i1 = Math.min(l.length, s1 - a);
    return [[l.slice(0, i0), false], [l.slice(i0, i1), true], [l.slice(i1), false]].filter(t => t[0]);
  });
}
/** Un renglon en tramos, uno detras del otro desde `x` (la letra activa; `pinta(t, x, y, marcado)` dibuja cada uno). */
function lineaMarcada(tr, x, y, pinta) { let cx = x; for (const [t, on] of tr) { pinta(t, cx, y, on); cx += ctx.measureText(t).width; } }
/** Lo que entro del texto de la ultima estampita dibujada (para las sondas: `cortados` > 0 = no entro entero). */
export const ALBUM_INFO = { id: null, renglones: 0, cortados: 0, paso: 0, desplaza: false };
const ALBUM_DESPL = { t0: 0 };
if (typeof window !== 'undefined') window.__albumInfo = ALBUM_INFO;

// EL AVISO DE TUTORIAL PENDIENTE (28/11, el autor: "que el juego rompa las bolas o avise con algun modal antes de entrar
// a otro modo que no sea tutorial si el jugador no paso las primeras 3 etapas"): sobre el menu de modos, una caja con
// las etapas que faltan y dos botones — IR AL TUTORIAL (el marcado de entrada) o JUGAR IGUAL. game.js `avisoTut`.
export const AVISO_TUT_HIT = [];   // [{ x, y, w, h }] de cada boton, para el tap
export function drawAvisoTut({ sel, faltan, t }) {
  // (21/12, el autor via DEMO: "Luego los carteles de jugar igual y qe se yo misma mecanica, juan preguntando o avisando"): lo
  // avisa JUAN, con su cara y a lapiz; los textos son los de siempre (reescribirlos en su voz espera el OK del autor)
  hojaJuan({ sel, titulo: T('avisoTutTitulo'), parrafos: [T('avisoTutTexto')],
    sub: T('avisoTutFaltan', { n: faltan.map(k => k + 1).join(' · ') }), botones: ['avisoTutIr', 'avisoTutIgual'] });
}
// LA BIENVENIDA DE JUAN (21/12, el autor via DEMO: "Apenas entramos al juego y se abre el menu deberiamos mostrar un modal con
// JUAN diciendo: … y boton ENTENDIDO"; "Only the first time"): sobre el menu de modos, la primera vez. game.js `juanBienv`.
export function drawJuanBienvenida() {
  hojaJuan({ sel: 0, titulo: '', parrafos: String(T('juanBienvTexto')).split('\n'), sub: '', botones: ['juanBienvOk'] });
}
// EL MENSAJE DE LA FECHA (25/12, el autor via DEMO: "un mensaje apenas entramos al juego en el menu principal, solo dialogo o chiste"):
// la caja de voz del vuelo —marco, cara, nombre y texto— abajo a la derecha, sin velo ni botones: el menu sigue andando. Un dia de
// memoria lo dice Juan, en su papel y a lapiz. `t` = segundos desde que salio, `fin` = cuando se va. Devuelve false cuando termino.
/** LA CINTA CELESTE Y BLANCA del 2 de abril: un lazo quieto prendido al papel, con el centro del nudo en (x, y + 9). */
function cintaArgentina(x, y) {
  ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  const punta = s => { ctx.beginPath(); ctx.moveTo(x + 6 * s, y + 21); ctx.quadraticCurveTo(x + 1 * s, y + 11, x - 4 * s, y + 5); ctx.quadraticCurveTo(x - 5 * s, y - 1, x, y - 1); };
  for (const s of [1, -1]) for (const [col, g] of [['#3c6f94', 5.4], ['#74acdf', 4.6], ['#f4f4ee', 1.6]]) { punta(s); ctx.strokeStyle = col; ctx.lineWidth = g; ctx.stroke(); }
  ctx.restore();
}
export const FECHA_DUR = 7;
const FECHA_ENTRA = 0.35;
export function drawFecha({ f, t, fin }) {
  if (t >= fin) return false;
  const k = Math.max(0, Math.min(1, t / FECHA_ENTRA, (fin - t) / FECHA_ENTRA)), e = 1 - (1 - k) * (1 - k);
  const CARA = 36, PAD = 6, LH = f.sobria ? 11.5 : 10, MAX = f.sobria ? 165 : 185, letra = () => (f.sobria ? juanFont(12) : '7.5px monospace');
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = letra();
  const filas = []; let l = '';
  for (const p of tx(f).split(' ')) { const q = l ? l + ' ' + p : p; if (l && ctx.measureText(q).width > MAX) { filas.push(l); l = p; } else l = q; }
  filas.push(l);
  const wt = Math.max(48, ...filas.map(q => ctx.measureText(q).width)) + (f.cinta ? 22 : 0), nombre = f.sobria ? 0 : 11;
  const w = Math.ceil(PAD * 3 + CARA + wt), h = Math.ceil(Math.max(CARA + (f.sobria ? 5 : 0), nombre + filas.length * LH) + PAD * 2);
  const x = Math.round(NW - (w + 10) * e), y = NH - 18 - h;
  if (f.sobria) hojaPegada(x, y, w, h, { id: 'fecha|' + f.id, cintas: [] }); else marcoVoz(x, y, w, h);
  if (f.sobria) caraJuan(x + PAD, y + PAD, CARA, UI.sello); else busto(f.cara, x + PAD, y + PAD, CARA);
  if (f.cinta) cintaArgentina(x + w - 13, y + 4);
  const tx0 = x + PAD * 2 + CARA, y0 = y + (h - nombre - filas.length * LH) / 2;
  if (nombre) { ctx.font = 'bold 7px monospace'; ctx.fillStyle = P.acento; ctx.fillText(f.quien, tx0, y0 + 7); }
  ctx.font = letra(); ctx.fillStyle = P.ink;
  filas.forEach((q, i) => { const yy = y0 + nombre + (i + 0.75) * LH; if (f.sobria) lapiz(q, tx0, yy, null, i + q.length); else ctx.fillText(q, tx0, yy); });
  ctx.restore();
  return true;
}
/** LA HOJA DE JUAN: la misma hoja pegada del aviso, con su cara a la izquierda y lo que dice a LAPIZ en su letra (Caveat,
 *  ctx.js FONTS.juan), en parrafos; arriba, si hay, el titulo con resaltador. Debajo, las respuestas como en hojaAviso. */
function hojaJuan({ sel, titulo, parrafos, sub, botones }) {
  titulo = enMayus(titulo);
  ctx.fillStyle = 'rgba(4,7,10,0.74)'; ctx.fillRect(0, 0, NW, NH);
  // (21/12, el autor: "el cuadrado de JUAN puede estar dentro del bloque de texto"): la cara arriba a la izquierda y el texto
  // la rodea — los renglones a su altura van corridos a su derecha; los de abajo, del ancho entero
  const w = 330, LADO = 34, PAD = 14, CARA_H = LADO + 9, tx0 = PAD + LADO + 10, anchoT = w - PAD * 2;
  const hTit = titulo ? 18 : 0, hSub = sub ? 14 : 0;
  // el texto, primero medido: { t, dx } por renglon (null = el aire entre parrafos)
  let fz = 12.5, lineas = [], LH = 0, AIRE_P = 0, altoTxt = 0;
  for (; fz >= 10; fz -= 0.5) {
    ctx.font = juanFont(fz); LH = fz * 0.95; AIRE_P = LH * 0.45; lineas = [];
    let yy = hTit;   // desde el borde de arriba del texto
    const dx = () => (yy < CARA_H ? tx0 - PAD : 0);
    parrafos.forEach((p, i) => {
      if (i) { lineas.push(null); yy += AIRE_P; }
      let l = '';
      for (const pal of String(p).split(' ')) {
        if (l && ctx.measureText(l + ' ' + pal).width > anchoT - dx()) { lineas.push({ t: l, dx: dx() }); yy += LH; l = pal; }
        else l = l ? l + ' ' + pal : pal;
      }
      if (l) { lineas.push({ t: l, dx: dx() }); yy += LH; }
    });
    altoTxt = yy - hTit;
    if (altoTxt <= 150) break;
  }
  const hT = Math.max(CARA_H + PAD * 2 - 2, PAD + hTit + altoTxt + hSub + PAD - 2), h = hT + RESP_H;
  const x = Math.round((NW - w) / 2), y = Math.round((NH - h) / 2);
  hojaPegada(x, y, w, h, { id: 'juan|' + (titulo || parrafos[0]), cintas: [] });
  caraJuan(x + PAD, y + PAD, LADO, UI.sello);
  let yy = y + PAD;
  ctx.textAlign = 'left';
  if (titulo) {
    const ancho = w - tx0 - PAD;
    tituloLogo(titulo, x + tx0, yy + 9, Math.min(12, 12 * ancho / anchoTitulo(titulo, 12)), UI.sello);
    yy += hTit;
  }
  ctx.font = juanFont(fz); yy += LH * 0.75;

  lineas.forEach((l, i) => { if (l === null) { yy += AIRE_P; return; } lapiz(l.t, x + PAD + l.dx, yy, null, i + l.t.length); yy += LH; });
  if (sub) { ctx.font = juanFont(Math.max(10, fz - 1.5)); lapiz(sub, x + PAD + (yy - y - PAD - LH * 0.75 < CARA_H ? tx0 - PAD : 0), yy + 2, UI.sello, 7); }
  respuestas(botones, sel, y + hT + 8);
}
/** LAS RESPUESTAS DE UN AVISO (22/12), escritas a maquina en la misma hoja: la elegida, en rojo con la insignia. `y` = la base de la letra. */
const RESP_H = 20;
function respuestas(botones, sel, y) {
  AVISO_TUT_HIT.length = 0;
  const bw = 130, bh = 20;
  botones.forEach((id, i) => {
    const cx = Math.round(NW / 2 + (botones.length === 1 ? 0 : i ? 8 + bw / 2 : -8 - bw / 2)), on = sel === i, txt = enMayus(T(id)), col = on ? UI.sello : UI.tinta;
    ctx.font = maqNombre(); ctx.textAlign = 'center';
    if (on) insigniaCentrada(cx, y, ctx.measureText(txt).width, col);
    tinta(txt, cx, y, col, i + 3);
    AVISO_TUT_HIT.push({ x: cx - bw / 2, y: y - 13, w: bw, h: bh });
  });
  ctx.textAlign = 'left';
}
/** EL AVISO EN PAPEL (21/12, el autor: "el cartel de todavia no terminaste el tutorial tambien tiene qe tener estilo nuevo"):
 *  una hoja sobre el menu velado — el titulo del logo en rojo, el texto a maquina y, en el mismo papel, las respuestas (22/12). */
function hojaAviso({ sel, titulo, texto, sub, botones }) {
  titulo = enMayus(titulo);
  ctx.fillStyle = 'rgba(4,7,10,0.74)'; ctx.fillRect(0, 0, NW, NH);
  const w = 320, lt = renglonesChicos(texto, w - 24), ls = renglonesChicos(sub, w - 24), h = 55 + (lt.length + ls.length) * 11 + (sub ? 3 : 0) + RESP_H, x = Math.round((NW - w) / 2), y = Math.round((NH - h) / 2);
  hojaPegada(x, y, w, h, { id: 'aviso|' + titulo, cintas: [] });
  tituloLogo(titulo, NW / 2, y + 27, Math.min(14, 14 * (w - 40) / anchoTitulo(titulo, 14)), UI.sello, 'center');
  ctx.textAlign = 'center';
  // el texto, a maquina y del cuerpo de siempre: si no entra, en dos renglones (22/12; antes se achicaba)
  [...lt, ...ls].forEach((l, i) => { ctx.font = maqDetalle(); tinta(l, NW / 2, y + 45 + i * 11 + (i >= lt.length ? 2 : 0), i < lt.length ? UI.tinta : UI.tintaBaja, 2 + i * 3); });
  respuestas(botones, sel, y + h - 15);
  return y + h;
}
// EL AVISO DE REINICIO (3/12, el autor: "si requiere reinicio que un modal confirme luego del cambio para que aplique y
// reinicie el juego"): al salir de OPCIONES con VSYNC o SIN BORDES cambiados. game.js `avisoReinicio`.
// (21/12, el autor via DEMO: "Yes, both"): en la hoja de papel como el del tutorial; se abre desde OPCIONES, asi que sus
// respuestas van en la tira RECORTADA (mas adentro)
export function drawAvisoReinicio({ sel }) {
  hojaAviso({ sel, titulo: T('avisoReiTitulo'), texto: T('avisoReiTexto'), sub: '', botones: ['avisoReiAhora', 'avisoReiDespues'] });
}
/** UPGRADE cambiado en la pausa (22/12): se aplica al arrancar una mision. Sin `reinicia` (CONTRARRELOJ) solo avisa. */
export function drawAvisoUpgrade({ sel, reinicia }) {
  hojaAviso({ sel: reinicia ? sel : 0, titulo: T('avisoUpgTitulo'), texto: T('avisoUpgTexto'), sub: T('avisoUpgSub'), botones: reinicia ? ['avisoUpgSi', 'avisoUpgNo'] : ['avisoUpgNo'] });
}
/** GUARDAR O DESCARTAR (24/12, game.js `opcSale`): que cambio, y las dos respuestas. ESC / ◯ no elige ninguna: se queda, con los cambios. */
export function drawAvisoGuarda({ sel, que }) {
  const lista = que.slice(0, 4).join(', ') + (que.length > 4 ? ' +' + (que.length - 4) : '');
  const y = hojaAviso({ sel, titulo: T('avisoGuardaTitulo'), texto: T('avisoGuardaTexto', { q: lista }), sub: T('avisoGuardaSub'), botones: ['avisoGuardaSi', 'avisoGuardaNo'] });
  ctx.textAlign = 'center'; ctx.font = labelFont(7); const t = pie('avisoGuardaPie'), w = ctx.measureText(t).width + 16;
  ctx.fillStyle = '#0b1013'; ctx.fillRect(NW / 2 - w / 2, y + 5, w, 13); ctx.fillStyle = '#b4c0c5'; ctx.fillText(t, NW / 2, y + 14); ctx.textAlign = 'left';   // (con su placa: abajo hay una lamina con textos)
}
/** RESTAURAR VALORES (12/12): la misma caja, CANCELAR de entrada */
export function drawAvisoRestaurar({ sel }) {   // (21/12) en papel
  hojaAviso({ sel, titulo: T('avisoResTitulo'), texto: T('avisoResTexto'), sub: T('avisoResSub'), botones: ['avisoResSi', 'avisoResNo'] });
}

// ---------- LAS ESTADISTICAS DEL JUGADOR (21/12, el autor via DEMO: "agregar un punto de menu con el detalle del puntaje actual del
// jugador en detalle de cada mision y demas, tiempos y cosas asi interesantes de datos del jugador"; systems/estadisticas.js) ----------
// El mismo esquema que el RANKING en papel: el encabezado de los submenus, a la IZQUIERDA las cinco pestañas (la marcada en su tira) y
// a la DERECHA una HOJA PEGADA escrita a maquina. Todo en coordenadas nativas: con el buffer a 4x el texto sale a la resolucion del monitor.
export const EST_TABS = ['est_t_resumen', 'est_t_libro', 'est_t_arcade', 'est_t_aviones', 'est_t_records'];
export const EST_HIT = [];   // [{ y0, y1, i }] de cada pestaña, en nativas (el clic)
// LAS DOS PANTALLAS DE ESTADISTICAS (21/12, el autor via DEMO: "estadisticas y ranking creo qe deberia ir dentro de un unico punto de
// menu, no ?"): MIS DATOS (drawEstadisticas) y RANKING (drawRanking). Comparten el encabezado con sus dos pestañas y las medidas
// —la columna, el paso de las pestañas y la hoja—: al pasar de una a la otra no salta nada
export const RANK_TABS = ['rankTotal', 'rankAvion', 'rankMision', 'est_m_contrarreloj'];
export const RANK_HIT = [];          // [{ x0, x1, y0, y1, i | fila }]: las pestañas y las filas del RANKING
export const EST_VISTAS_HIT = [];    // [{ x0, x1, y0, y1, id }]: MIS DATOS y RANKING, `id` = el estado del juego
const EST_HOJA = { x: 184, y: 100, w: 266, h: 158 }, EST_X = 40, EST_LW = 128, EST_Y0 = 128, EST_PASO = 16;
function encabezadoEstad(cual) {
  // (22/12) sobre la foto como los demas menus: el titulo del logo y la insignia en la pestaña elegida; el papel es la hoja de la derecha
  veloLista();
  ctx.textAlign = 'center'; ctx.fillStyle = P.acento; ctx.font = titleFont(26);
  tituloSub();
  tituloFoto('est_titulo', 86, EST_LW);
  EST_VISTAS_HIT.length = 0;
  let x = EST_HOJA.x + 12;
  for (const [id, k] of [['estadisticas', 'est_v_datos'], ['ranking', 'rankTitulo']]) {
    const on = id === cual; ctx.font = letraNombre();
    const tw = ctx.measureText(enMayus(T(k))).width;
    if (on) insignia(x, 85.5, tw, P.acento);
    ctx.font = letraNombre(); ctx.textAlign = 'left'; ctx.fillStyle = on ? P.acento : P.ink;
    ctx.fillText(enMayus(T(k)), x, 85.5);
    EST_VISTAS_HIT.push({ x0: x - 8, x1: x + tw + 8, y0: 72, y1: 92, id });
    x += tw + 22;
  }
}
/** El subtitulo de la columna; si pide dos renglones, arranca mas arriba para no tocar la primera tira. */
function subEstad(clave) {
  const ls = renglones(T(clave), EST_LW).slice(0, 2);
  ls.forEach((l, i) => ctx.fillText(l, EST_X, (ls.length > 1 ? 99.5 : 102) + i * 7.5));
}
/** Una pestaña de la columna: la elegida, en amarillo con su linea; con el foco (`foco`), tambien la estrella. */
function pestania(txt, y, on, foco) {
  txt = enMayus(txt);
  ctx.font = letraNombre(); ctx.textAlign = 'left'; ctx.fillStyle = on ? P.acento : P.ink;
  ctx.fillText(txt, EST_X, y, EST_LW);
  if (!on) return;
  ctx.fillRect(EST_X, y + 2.75, Math.min(EST_LW, ctx.measureText(txt).width), 0.75);
  if (foco) estrellita(EST_X - 8, y - 2.9, P.acento);
}
const estNum = n => Math.round(n || 0).toLocaleString(getLang() === 'en' ? 'en-US' : 'es-AR');
/** Una duracion larga: «11 h 37 min», «12 min», «45 s». */
function estDur(s) {
  s = Math.round(s || 0);
  if (s >= 3600) return Math.floor(s / 3600) + ' h ' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') + ' min';
  if (s >= 60) return Math.floor(s / 60) + ' min';
  return s + ' s';
}
/** Un tiempo de mision: «6:52» (o «1:02:10»). */
function estReloj(s) {
  s = Math.round(s || 0); const p = n => String(n).padStart(2, '0');
  return s >= 3600 ? Math.floor(s / 3600) + ':' + p(Math.floor((s % 3600) / 60)) + ':' + p(s % 60) : Math.floor(s / 60) + ':' + p(s % 60);
}
function estFecha(ts) { const d = new Date(ts), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear(); }
/** Una estrellita a lapiz: llena si `llena`, si no el contorno. */
function estEstrella(cx, cy, r, llena) { multiplica('estrella|' + cx + '|' + cy + '|' + r + '|' + !!llena, cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, g => estEstrellaEn(g, cx, cy, r, llena)); }
function estEstrellaEn(ctx, cx, cy, r, llena) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  ctx.closePath();
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  if (llena) { ctx.fillStyle = UI.sello; ctx.fill(); } else { ctx.strokeStyle = 'rgba(60, 45, 30, 0.45)'; ctx.lineWidth = 0.5; ctx.stroke(); }
  ctx.restore();
}
export function drawEstadisticas(w) {
  const X = EST_X, LW = EST_LW;
  encabezadoEstad('estadisticas');
  // LA COLUMNA DE LA IZQUIERDA: el subtitulo y las pestañas, una debajo de la otra
  ctx.fillStyle = P.dim; ctx.font = letraNota();
  subEstad('est_sub');
  let y = EST_Y0;
  EST_HIT.length = 0;
  EST_TABS.forEach((k, i) => {
    const on = i === w.tab;
    pestania(T(k), y, on, on);
    EST_HIT.push({ y0: y - 11, y1: y + 5, x1: X + LW, i });
    y += EST_PASO;
  });
  const d = w.datos || {};
  if (w.muestra) { ctx.fillStyle = UI.sello; ctx.font = labelFont(7); ctx.fillText(T('est_muestra'), X, NH - 12); }

  // LA HOJA, a la derecha
  const R = EST_HOJA;
  hojaPegada(R.x, R.y, R.w, R.h, { k: 0.8, id: 'datos|' + w.tab, sin: ['l'], evita: ['ranking', ['l']] });   // (una hoja por pestaña, y ninguna como la del RANKING)
  const sx = R.x + 12, sw = R.w - 24, RH = 11;
  let yy = R.y + 17, sem = 0;
  const F = px => fuenteCruda('SpecialElite', px);
  const corta = (s, max) => { s = String(s); while (ctx.measureText(s).width > max && s.length > 3) s = s.slice(0, -2) + '…'; return s; };
  // un renglon «RUBRO . . . . . VALOR», con los puntos de la maquina entre los dos
  const renglon = (rot, val, nota) => {
    ctx.font = F(7.5); ctx.textAlign = 'left';
    const r = corta(T(rot), sw * 0.62); tinta(r, sx, yy, UI.tinta, sem++);
    ctx.textAlign = 'right'; tinta(val, sx + sw, yy, UI.tinta, sem++);
    const x0 = sx + ctx.measureText(r).width + 4, x1 = sx + sw - ctx.measureText(val).width - 4;
    ctx.font = F(6); const xn = nota ? x1 - ctx.measureText(nota).width - 4 : x1;   // (la nota va sin puntos debajo)
    if (xn > x0) multiplica('puntos|' + x0 + '|' + xn + '|' + yy, x0 - 1, yy - 2, xn + 2, yy + 2, g => {   // (22/12: horneados, render/ctx.js)
      g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(60, 45, 30, 0.35)';
      for (let x = x0; x < xn; x += 3) g.fillRect(x, yy - 0.6, 0.7, 0.7);
      g.restore(); });
    if (nota) { ctx.font = F(6); ctx.textAlign = 'right'; tinta(nota, x1 - 2, yy, UI.sello, sem++); }
    ctx.textAlign = 'left'; yy += RH;
  };
  // una tabla: `cols` [{ k, x, al }] (x relativo a sx), `filas` [[celdas]] (una celda puede ser { est: n })
  const tabla = (cols, filas) => {
    ctx.font = F(6);
    for (const c of cols) { if (!c.k) continue; ctx.textAlign = c.al || 'left'; tinta(T(c.k), sx + c.x, yy, UI.sello, sem++); }   // (sin rotulo: las estrellas se explican solas)
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(60, 45, 30, 0.4)'; ctx.fillRect(sx, yy + 2.5, sw, 0.5); ctx.restore();
    yy += RH + 1;
    for (const f of filas) {
      cols.forEach((c, j) => {
        const v = f[j];
        if (v && typeof v === 'object') { for (let s = 0; s < 4; s++) estEstrella(sx + c.x - 9 + s * 6, yy - 2.6, 2.4, s < v.est); return; }
        ctx.font = F(7.5); ctx.textAlign = c.al || 'left';
        tinta(j === 0 ? corta(v, (cols[1].x - (cols[1].al === 'right' ? 40 : 4))) : v, sx + c.x, yy, UI.tinta, sem++);
      });
      yy += RH;
    }
    ctx.textAlign = 'left';
  };
  const vacio = clave => {
    ctx.textAlign = 'center'; ctx.font = F(8.5);
    const ls = renglones(T(clave), sw - 10), y0 = R.y + R.h / 2 - (ls.length - 1) * 5.5;
    ls.forEach((l, i) => tinta(l, R.x + R.w / 2, y0 + i * 11, UI.tinta, i + 3));
    ctx.textAlign = 'left';
  };
  const mis = d.misiones || {}, avs = d.aviones || {}, raya = '—';
  if (w.tab === 0) {   // RESUMEN
    const libro = LIBRO_VUELO.filter(m => (mis[m.id] || {}).ok > 0).length;
    const fav = Object.keys(avs).sort((a, b) => (avs[b].segs || 0) - (avs[a].segs || 0))[0];
    const pl = fav && (avs[fav].segs || 0) > 0 ? PLANES.find(p => p.key === fav) : null;
    const de = (a) => a ? a[0] + ' / ' + a[1] : raya;
    renglon('est_puntos', estNum(w.puntos));
    renglon('est_horas', estDur(d.segs));
    renglon('est_salidas', estNum(d.corridas));
    renglon('est_cumplidas', estNum(d.cumplidas));
    renglon('est_libro', libro + ' / ' + LIBRO_VUELO.length);
    renglon('est_estampitas', de(w.estampitas));
    renglon('est_logros', de(w.logros));
    renglon('est_tutorial', de(w.tutorial));
    renglon('est_favorito', pl ? nombreMenu(txDato(pl.name)) : raya);
    renglon('est_desde', d.desde ? estFecha(d.desde) : raya);
  } else if (w.tab === 1) {   // LIBRO DE VUELO
    tabla([{ k: 'est_c_mision', x: 0 }, { k: 'est_c_mejor', x: 132, al: 'right' }, { k: '', x: 158, al: 'center' },
      { k: 'est_c_tiempo', x: 208, al: 'right' }, { k: 'est_c_cumplida', x: sw, al: 'right' }],
    LIBRO_VUELO.map(m => { const r = mis[m.id] || {};
      return [nombreMenu(tx(m.name)), r.mejor ? estNum(r.mejor) : raya, { est: r.est || 0 }, r.tMin ? estReloj(r.tMin) : raya, (r.ok || 0) + ' / ' + (r.int || 0)]; }));
  } else if (w.tab === 2) {   // ARCADE
    tabla([{ k: 'est_c_modo', x: 0 }, { k: 'est_c_mejor', x: 122, al: 'right' }, { k: 'est_c_larga', x: 166, al: 'right' },
      { k: 'est_c_km', x: 196, al: 'right' }, { k: 'est_c_salidas', x: sw, al: 'right' }],
    (w.arcade || []).map(a => { const r = mis[a.id] || {};
      return [a.nombre, a.id === 'islas' ? raya : r.mejor ? estNum(r.mejor) : raya, r.tMax ? estReloj(r.tMax) : raya, r.km ? estNum(r.km) : raya, estNum(r.int)]; }));
  } else if (w.tab === 3) {   // AVIONES
    const ks = Object.keys(avs).filter(k => (avs[k].segs || 0) >= 1 || avs[k].salidas).sort((a, b) => (avs[b].segs || 0) - (avs[a].segs || 0));
    if (!ks.length) vacio('est_vacio');
    else tabla([{ k: 'est_c_avion', x: 0 }, { k: 'est_c_tiempo_av', x: 150, al: 'right' }, { k: 'est_c_salidas', x: 192, al: 'right' }, { k: 'est_c_mejor', x: sw, al: 'right' }],
      ks.slice(0, 11).map(k => { const pl = PLANES.find(p => p.key === k), r = avs[k];
        return [pl ? nombreMenu(txDato(pl.name)) : k, estDur(r.segs), estNum(r.salidas), r.mejor ? estNum(r.mejor) : raya]; }));
  } else {   // RECORDS Y CURIOSIDADES
    const pct = d.disparos ? Math.round(100 * d.impactos / d.disparos) + '%' : raya;
    renglon('est_aire', estNum(d.aire));
    renglon('est_tierra', estNum(d.tierra));
    renglon('est_harriers', estNum(d.harriers));
    renglon('est_buques', estNum(d.buques));
    renglon('est_disparos', estNum(d.disparos));
    renglon('est_punteria', pct);
    renglon('est_ras', d.rasMax ? T('est_nivel').replace('{n}', d.rasMax) : raya);
    renglon('est_roces', estNum(d.roces));
    renglon('est_esquives', estNum(d.esquives));
    renglon('est_aterrizajes', estNum(d.aterrizajes), d.perfectos ? T('est_perfectos').replace('{n}', d.perfectos) : null);
    renglon('est_eyecciones', estNum(d.eyecciones));
    renglon('est_km', estNum(d.km));
  }
}

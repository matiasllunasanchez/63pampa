// ################################################################################################################
// ####  MODULO VIVO, CON UN MODO APARTADO ADENTRO: el dibujo del lider, la cinta y las amenazas del Exocet son del juego:
// ####  la escolta del Exocet (los compañeros y el tramo al buque; hoy ninguna mision prende `cfg.persec`). Lo APARTADO es el modo de JUEGO
// ####  RAPIDO 'persec' (PERSECUCION infinita, fuera del menu desde el 4/10: data/cuarentena.js). Se diseña y se
// ####  prueba contra la escolta del Exocet, NUNCA contra ese modo: lo jugable es data/cuarentena.js MODOS_JUGABLES.
// ################################################################################################################
// EL DIBUJO DEL LIDER de la PERSECUCION.
//
// Plan: docs/sistemas/PLAN_HARRIERS_PERSECUCION.md, PLAN B · fase N0. La logica vive en
// systems/persec.js; aca solo se LEE su snapshot y se pinta (convencion 4 de ARQUITECTURA).
//
// ES EL MISMO AVION QUE VOLAS VOS, y eso no es economia de arte: es la lectura. El lider es un
// numeral de tu escuadrilla —un A-4 igual al tuyo, con el mismo indicativo que escuchas por
// radio— y verlo idéntico es lo que hace que seguirlo se sienta como volar de numeral y no como
// perseguir un objetivo. Se usa la MISMA hoja de PLANES que render/plane.js, con la columna del
// banqueo elegida por su alabeo real: cuando el lider esquiva, banquea, y ese banqueo es el aviso
// anticipado de que ahi adelante hay algo. La mitad del modo esta en ese detalle.
//
// EL SEGUIMIENTO DE DISTANCIA es gratis: proj() lo achica solo con la z. Lejos es un punto en el
// horizonte y cerca te tapa el cuadro, que es exactamente la informacion que el jugador necesita
// para dosificar el gas sin mirar ningun numero.

import { ctx, px, PZ, DW } from './ctx.js';
import { proj } from '../core/fx.js';
import { P } from '../data/palette.js';
import { PLANES, SHEET_FW, SHEET_FH, SHEET_NF } from '../data/planes.js';
import { PURS_WASH_D, PURS_F_MIN } from '../data/tuning.js';
import { PLANE_SCALE } from './plane.js';
import { drawBorde } from './borde.js';
import { dibujaHoja } from './cuadro.js';
import { snapshot, puestosEscolta, amenazasExocet } from '../systems/persec.js';
import { T } from '../core/i18n.js';
import * as muni from './municion.js';
import { run } from '../core/run.js';
import { luz } from './brillo.js';
import { llamaExocet, humoExocet, cuadroExocet } from './exocet.js';
import { drawAvionVuelo, tonelCompa } from './squad.js';

// LA ESTELA DEL EXOCET (autor, 15/10: "el Exocet debe volar marcando estela bien potente"). Va ANCLADA
// AL MAR y no a la pantalla: cada bocanada queda donde el misil paso (su posicion en el recorrido), asi
// que el mundo la trae hacia la camara y se ve el rastro entero entre vos y el misil, abriendose y
// apagandose con la edad. Es estado de DIBUJO (como los regueros del Pulso), no de juego.
const ESTELA = [];
// HUMO, NO BURBUJAS (autor, 15/10: "mas humo y menos burbujas"): bocanadas SEGUIDAS y tenues que se
// pisan entre si — cada una con su tamaño y su temblor, gris que se ensucia con la edad — para que
// juntas se lean como una columna continua y no como cuentas en un hilo.
const ESTELA_PASO = 0.9, ESTELA_VIDA = 3.2;
function estelaExocet(L) {
  const pos = run.dist + (L.z - PZ), ult = ESTELA[ESTELA.length - 1];
  if (ult && (pos < ult.pos - 60 || L.t < ult.t)) ESTELA.length = 0;   // un salto no es un vuelo
  if (!ult || pos - ult.pos >= ESTELA_PASO)
    ESTELA.push({ pos, x: L.x, y: L.y, t: L.t, s: 0.7 + Math.random() * 0.6, dx: (Math.random() - 0.5) * 0.8, dy: Math.random() * 0.6 });
  while (ESTELA.length && (ESTELA[0].pos - run.dist < 2 || L.t - ESTELA[0].t > ESTELA_VIDA)) ESTELA.shift();
  for (const e of ESTELA) {
    const edad = L.t - e.t, a = Math.max(0, 1 - edad / ESTELA_VIDA);
    // el humo se ABRE y SUBE un poco con la edad, y deriva: no se queda en la linea exacta del misil
    const q = proj(e.x + e.dx * edad * 2, e.y + e.dy * edad * 1.5, PZ + (e.pos - run.dist));
    const r = Math.max(0.8, Math.min(8, (0.9 + edad * 2.6) * e.s * q.k * 0.42));
    // (5/12, "estela de humo… epico"): la bocanada con volumen del misil pilotable (render/exocet.js humoExocet), mas gorda
    humoExocet(q.x, q.y, r * 1.35, 0.4 * a * a + 0.08, edad, ESTELA_VIDA);
  }
  ctx.globalAlpha = 1;
}
/** EL MOTOR DEL EXOCET (autor, 15/10: "el fuego de atras como los destellos de turbina"): la misma
 *  receta que la tobera del avion (render/plane.js `tobera`) — dos resplandores sin borde, amarillo
 *  adentro y naranja afuera, con el mismo pulso rapido, y la luz que derrama en el aire. */
function motorExocet(x, y, u) {
  const p = 0.86 + 0.10 * Math.sin(run.t * 30) + Math.random() * 0.04;
  const R = u * 4.5 * p;
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, 'rgba(255,170,90,0.55)');
  g.addColorStop(0.45, 'rgba(224,110,36,0.32)');
  g.addColorStop(1, 'rgba(180,70,22,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.72, 0, 0, 6.2832); ctx.fill();
  const r2 = R * 0.38;
  const g2 = ctx.createRadialGradient(x, y, 0, x, y, r2);
  g2.addColorStop(0, 'rgba(255,245,170,0.95)');
  g2.addColorStop(0.5, 'rgba(255,180,60,0.6)');
  g2.addColorStop(1, 'rgba(240,120,30,0)');
  ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(x, y, r2, r2 * 0.72, 0, 0, 6.2832); ctx.fill();
  luz(ctx, x, y, R * 2.6, [255, 150, 70], 0.7);
}

/** Un cuadro del lider. Va en la capa del MUNDO (antes del avion del jugador): siempre esta mas
 *  lejos que vos — es la definicion del modo — asi que no hace falta el reparto en dos pasadas
 *  que si necesita LA COLA. `selPlane` es el avion elegido en el menu: game.js lo pasa igual que
 *  se lo pasa a drawFormation, porque ese dato vive en el menu y no en un store. */
export function drawPersec(selPlane) {
  const L = snapshot();
  if (!L) return;
  const s = proj(L.x, L.y, L.z);
  const kRef = proj(0, 0, PZ).k;
  const yo = PLANES[selPlane] || PLANES[0];
  // el lider es tu mismo avion, salvo que la persecucion diga otro (EL INVINCIBLE: el A-4C detras de
  // los Super Etendard). Los compañeros de la escolta del Exocet son siempre el tuyo.
  const pl = (L.plane && PLANES.find(p => p.key === L.plane)) || yo;
  // PISO DE TAMAÑO, y no es una licencia: es la misma regla que la cabeza de las trazadoras ("nunca
  // menos de 2 px"). La banda del §4 va de 60 a 140 unidades, o sea que el lider proyecta entre 11
  // y 5 px de los 480 del mundo — a ese tamaño no se le puede leer el BANQUEO, y leerle el banqueo
  // es la mitad del modo (es el aviso anticipado de que ahi adelante hay algo). Sin el piso,
  // "seguir la linea del lider enseña a leer el pasillo" es una frase y no un mecanismo.
  //
  // Se toca el DIBUJO y no la banda a proposito: PURS_D es un numero de juego que da el plan, y
  // achicarlo para que el sprite se vea seria arreglar la legibilidad rompiendo el diseño.
  const f = Math.max(PURS_F_MIN, s.k / kRef);

  // ESTELA DE LA TOBERA: dos motas calientes que quedan atras. Es lo unico que se ve del lider
  // cuando esta en el fondo de la banda y ya casi no mide un pixel, y por eso existe — sin esto,
  // "lo estas perdiendo" se lee recien cuando ya lo perdiste.
  ctx.globalAlpha = 0.5;
  px(s.x - 1, s.y + 0.5 * f, 2, Math.max(1, f), P.accent);
  ctx.globalAlpha = 1;

  // LA LLAMA DEL TIRON (N5). Tiene que verse a la distancia de la banda, donde el avion mide cinco
  // pixeles: por eso es una pluma detras de la tobera y no un detalle del sprite. El parpadeo sale
  // del reloj del lider y NO de Math.random() — un patron visual sorteado por cuadro es la trampa
  // #3 del repo (SPEC_AGUA_OLAS §1) y ademas titila como un pixel roto.
  if (L.tir === 2) {
    const p = 0.75 + 0.25 * Math.sin(L.t * 41);
    const lg = Math.max(3, 7 * f) * p;
    ctx.globalAlpha = 0.85;
    px(s.x - 1.5, s.y + 0.4 * f, 3, lg, P.warn);
    px(s.x - 0.5, s.y + 0.4 * f, 1, lg * 0.6, '#fff2d8');
    ctx.globalAlpha = 1;
  }

  // EL EXOCET (libro r5, EL INVINCIBLE): el lider es el misil, visto de cola, con el motor encendido.
  // Mas chico que un avion pero con piso, por lo mismo que el avion: hay que poder verlo en el fondo
  // de la banda — es lo que se esta escoltando.
  if (L.tipo === 'exocet') {
    estelaExocet(L);
    // LOS COMPAÑEROS, alrededor del misil en los puestos del despegue: del mas lejano al mas cercano,
    // para que el de adelante tape al de atras. Mismo avion que el tuyo, de cola y nivelado.
    const pts = puestosEscolta().slice().sort((a, b) => b.z - a.z);
    // (13/12, el autor: "muy rectos o estaticos, quiero que se muevan como mi propio avion"; "no giran sobre su eje como con
    // el stick derecho"): cada uno con su pose —la hoja fina del jugador— y, cada tanto, su tonel (la hoja 8)
    if (yo.sheetOk) {
      for (const p of pts) {
        if (p.z < 3.8) continue;   // (al entrar vienen de atras de la camara: 25/11)
        drawAvionVuelo(yo.key, p.x, p.y, p.z, 0, { bank: p.bank, pitch: p.pitch, giro: tonelCompa(p.t, p.i) });
      }
    }
    const caja = Math.max(6, 16 * f);
    // (5/12, "el doble de calidad… epico"): el misil de la hoja horneada del tonel (de cola, nivelado) y la llama grande
    const lado = Math.max(10, 30 * f);
    // (el motor de antes sorteaba su latido con Math.random() cada cuadro; se sigue consumiendo uno para no correr la
    // secuencia del azar del juego desde el dibujo — el test de la escolta de tools/regresion.mjs depende de ella)
    Math.random();
    if (cuadroExocet(s.x, s.y, lado, lado)) llamaExocet(s.x, s.y, Math.max(0.8, f * 1.6));
    else if (motorExocet(s.x, s.y, Math.max(0.6, f)), !muni.dibujar(muni.MISIL, 0, s.x, s.y, caja)) {
      px(s.x - 1, s.y - 3 * f, 2, 6 * f, '#d7dde0');   // respaldo sin hoja: un huso claro
    }
    return;
  }
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  if (pl.sheetOk) {
    // LA COLUMNA SALE DEL ALABEO REAL. Es la misma cuenta que hace render/plane.js con tu propio
    // avion, y tiene que ser la misma: si el lider banqueara distinto que vos, copiarle la linea
    // dejaria de enseñar nada.
    const col = Math.round((1 - Math.max(-1, Math.min(1, L.bank))) / 2 * (SHEET_NF - 1));
    const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
    dibujaHoja(ctx, pl.sheetImg, col * SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1),
      s.x - w / 2, s.y - h / 2, w, h);
    // la luz de borde, igual que tu avion y el escuadron: es el mismo A-4 y tiene que verse igual
    drawBorde(ctx, pl.sheetImg, col * SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), s.x - w / 2, s.y - h / 2, w, h);
  } else if (pl.ready) {
    const w = 76 * PLANE_SCALE * f, h = w * pl.h / pl.w;
    ctx.drawImage(pl.img, s.x - w / 2, s.y - h / 2, w, h);
  } else {
    // RESPALDO SIN ASSETS (regla P2 de siempre): silueta a mano. El modo tiene que ser jugable con
    // la carpeta de arte vacia, y para eso alcanza con que se vea DONDE esta y como banquea.
    const k = s.k;
    const inc = L.bank * 0.5 * k;
    px(s.x - 4 * k, s.y - 0.4 * k - inc, 4 * k, 0.8 * k, P.bodyDark);   // ala izquierda
    px(s.x, s.y - 0.4 * k + inc, 4 * k, 0.8 * k, P.bodyDark);           // ala derecha
    px(s.x - 1 * k, s.y - 1.2 * k, 2 * k, 2.4 * k, P.bodyDark);         // fuselaje
  }
  ctx.imageSmoothingEnabled = smooth;
}

// ---------------- N1: LA CINTA DE FORMACION ----------------
//
// EL §4 PIDE UN INSTRUMENTO, NO UN NUMERO: "cinta vertical estilo instrumento, no números". La
// razon es la de siempre en este juego — un numero hay que leerlo y traducirlo, y una aguja se ve
// con el rabillo del ojo mientras estas esquivando un mastil. Ademas dice la verdad completa de un
// vistazo: donde estas, donde esta la banda, y para que lado te estas yendo.
//
// COMO SE LEE, de arriba hacia abajo: arriba es LEJOS (lo estas perdiendo) y abajo es CERCA (te le
// vas encima). Es la orientacion de un altimetro de cinta y la misma que ya usa el jugador para
// pensar el pasillo. La franja clara del medio es la banda; la aguja sos vos.

// Medido contra la captura: con y 74 / h 62 el pie de la cinta —justo la zona de ESTELA, la que
// avisa que te le vas encima— caia encima del panel de instrumentos de abajo y se perdia. Sube y
// se acorta para terminar despegada del panel.
//
// Y SE MUDO AL BORDE DERECHO (pedido del autor, 17/9): a la izquierda le pasaba por encima al
// tablero del escuadron, al panel de alerta y a la cara del piloto, que es la columna donde el HUD
// apila TODO lo que entra y sale. El costado derecho a esta altura es cielo en cualquier mision.
// Arranca en y 34 y no pegada al techo por dos cosas que ocupan ese borde: el rotulo con el nombre
// del lider, que la cinta dibuja 10 px MAS ARRIBA de su propia caja, y el reproductor de musica,
// que se dibuja FUERA del canvas (src/index.html) y por eso no aparece en ninguna cuenta de este
// archivo.
const CINTA = { x: DW - 24, y: 34, w: 7, h: 56 };

/** Donde esta la cinta, con el rotulo del lider que va 10 px por encima (grilla de DISEÑO). Lo
 *  pide el FOCO de las lecciones: si la cinta se muda otra vez, el foco se muda con ella. */
export const cintaRect = () => ({ x: CINTA.x - 12, y: CINTA.y - 11, w: CINTA.w + 24, h: CINTA.h + 12 });

/** La cinta de formacion. OJO CON EL ESPACIO DE COORDENADAS: esto va en la grilla de DISEÑO
 *  (320x180), adentro del `ctx.scale(U)` del HUD — mientras que `drawPersec`, arriba en este mismo
 *  archivo, va en la grilla de MUNDO (480x270). Es la trampa #4 del repo y aca conviven las dos.
 *  Solo existe mientras haya persecucion: fuera del modo no ocupa un pixel. */
export function drawCinta() {
  const L = snapshot();
  if (!L) return;
  // (13/12, el autor: "la idea es no tenerla"): la cinta del CAMINO DEL EXOCET ya no se dibuja — lo que viene lo avisa por
  // radio el otro piloto (game.js ESC_AVISO). drawCaminoExo queda por si vuelve
  if (L.tipo === 'exocet') return;
  const { x, y, w, h } = CINTA;
  // el rango dibujado va de 0 a hi*1.5: mas alla la aguja se clava en el tope, que es exactamente
  // la lectura correcta ("lo estas perdiendo") y no hace falta escala infinita para decirla
  const max = L.hi * 1.5;
  const aY = d => y + h - Math.max(0, Math.min(1, d / max)) * h;

  ctx.globalAlpha = 0.75;
  px(x - 1, y - 1, w + 2, h + 2, '#0d1418');
  ctx.globalAlpha = 1;
  // LA BANDA: la unica parte clara de la cinta. Todo lo demas es fondo, asi que el ojo va sola.
  const yLo = aY(L.hi), yHi = aY(L.lo);
  px(x, yLo, w, Math.max(1, yHi - yLo), '#24424a');
  px(x, yLo, w, 1, P.crest);
  px(x, yHi - 1, w, 1, P.crest);

  // LA ZONA DE ESTELA, abajo de todo: la franja donde el aire ya esta sucio. Se pinta en el color
  // de peligro para que "abajo del todo es malo" no haya que aprenderlo muriendo.
  const yW = aY(PURS_WASH_D);
  px(x, yW, w, Math.max(1, y + h - yW), '#4a2318');

  // LA AGUJA: vos. Sale del ancho de la cinta para los dos lados — una marca que se sale del
  // instrumento se ve aunque estes mirando el mastil que viene.
  const dentro = L.d >= L.lo && L.d <= L.hi;
  const ay = Math.round(aY(L.d));

  // EL CIERRE (N5): la COLA de la aguja. Sale de la aguja hacia donde vas a estar —abajo si te
  // estas acercando, arriba si te estas descolgando— y su largo es cuan rapido. La aguja sola dice
  // donde estas, que es informacion que llega tarde: cuando toca el borde ya empezo la gracia. Esta
  // cola es la unica parte del instrumento que habla del FUTURO, que es como se vuela formacion de
  // verdad — no se mira la distancia, se mira si crece o se achica.
  const c = Math.max(-1, Math.min(1, L.cierre / L.cmax));
  if (Math.abs(c) > 0.06) {
    // c > 0 = te acercas = la aguja BAJA (menos distancia es mas abajo en la cinta). Se RECORTA a la
    // cinta: con la aguja clavada en un extremo la cola se iria del instrumento, y una marca que se
    // dibuja fuera de su caja es la forma mas facil de que el HUD deje de leerse como un aparato.
    const y0 = Math.max(y, Math.min(y + h, c > 0 ? ay : ay - Math.abs(c) * h * 0.28));
    const y1 = Math.max(y, Math.min(y + h, c > 0 ? ay + c * h * 0.28 : ay));
    // VA POR FUERA, en un riel propio a la izquierda: adentro de la cinta la cola se pierde contra
    // el relleno de la banda (medido en la captura n5_c). Asi el instrumento queda con dos rieles y
    // cada uno dice una cosa — izquierda el CIERRE (para donde vas), derecha la GRACIA (cuanto te
    // queda) — y la cinta del medio sigue siendo solo la distancia.
    px(x - 5, y0, 2, Math.max(1, y1 - y0), c > 0 ? P.warn : P.accent);
  }

  px(x - 2, ay - 1, w + 4, 2, dentro ? P.foam : P.warn);

  // LA GRACIA, como un hilo que se vacia PEGADO a la cinta. Solo aparece cuando estas gastandola:
  // un contador siempre visible seria un reloj de cuenta regresiva permanente, y este modo ya
  // tiene bastante tension con el acelerador.
  if (L.fuera > 0.05) {
    const f = 1 - Math.min(1, L.fuera / L.gracia);
    px(x + w + 2, y, 2, h, '#1a2226');
    px(x + w + 2, y + h * (1 - f), 2, Math.max(1, h * f), f < 0.35 ? P.warn : P.accent);
  }

  // EL INDICATIVO, con placa. Sin ella el gris se perdia contra el cielo del amanecer — y el
  // nombre no es decorativo: es a quien le esta hablando la radio cuando grita "¡Cerrá, PUMA!".
  ctx.font = '6px monospace'; ctx.textAlign = 'center';
  const tw = ctx.measureText(L.nombre).width + 4;
  ctx.globalAlpha = 0.8;
  // EL TIRON EN LA PLACA (N5): durante el aviso la placa late, y mientras quema queda encendida. La
  // radio ya lo grito, pero el grito es un cartel que pasa — y el tiron dura varios segundos con el
  // jugador mirando el pasillo. Esto es lo que queda prendido mientras tanto.
  const enc = L.tir === 2 || (L.tir === 1 && Math.sin(L.t * 18) > 0);
  px(x + w / 2 - tw / 2, y - 10, tw, 8, enc ? P.warn : '#0d1418');
  ctx.globalAlpha = 1;
  ctx.fillStyle = enc ? '#0d1418' : P.accent;
  ctx.fillText(L.nombre, x + w / 2, y - 4);
}

// ---------------- EL CAMINO DEL EXOCET (5/12) ----------------
// El autor, con la cinta de formacion en la escolta del Exocet: "no entiendo que es esto ni como funciona. No es claro, no es
// visiblemente lindo". En la escolta el misil se acomoda solo en la banda — la distancia no le pedia nada al jugador. Lo que
// importa es OTRA cosa: que se le viene al misil. Misma caja y mismo lugar, otra lectura:
//   · abajo, el MISIL (la flechita blanca); arriba, LO QUE VIENE — la cinta es el camino del misil, de cerca a lejos;
//   · cada amenaza es una marca a su distancia: ROJA si va al misil, NARANJA corrida a tu lado si ya te sigue a vos (cebo);
//   · la franja roja de abajo es "ya lo choca": lo que entra ahi titila;
//   · debajo, la palabra: LIBRE (verde) o AMENAZA (roja) — se entiende sin leer el resto.
const CAMINO_RANGO = 520, CAMINO_CHOQUE = 90;
function drawCaminoExo(L) {
  const { x, w, h } = CINTA, y = CINTA.y;
  const am = amenazasExocet(CAMINO_RANGO);
  const alMisil = am.filter(a => !a.cebo);
  const aY = d => y + h - Math.max(0, Math.min(1, d / CAMINO_RANGO)) * h;
  ctx.globalAlpha = 0.8;
  px(x - 1, y - 1, w + 2, h + 2, '#0d1418');
  ctx.globalAlpha = 1;
  px(x, y, w, h, '#14262b');
  // la zona de choque, abajo, en el rojo de peligro
  const yC = aY(CAMINO_CHOQUE);
  px(x, yC, w, y + h - yC, '#4a2318');
  px(x, yC, w, 1, '#8a3a24');
  // rayitas cada 100: es una cinta de distancia, no una barra de vida
  for (let d = 100; d < CAMINO_RANGO; d += 100) px(x + w - 2, Math.round(aY(d)), 2, 1, '#2f4a52');
  // EL MISIL, abajo: una flechita blanca que apunta hacia arriba (para alla va)
  const mx = x + Math.floor(w / 2);
  px(mx, y + h - 6, 1, 5, '#f0efe6'); px(mx - 1, y + h - 4, 3, 1, '#f0efe6'); px(mx - 1, y + h - 1, 3, 1, '#ff9a3a');
  // LAS AMENAZAS
  const tit = Math.sin(L.t * 16) > 0;
  for (const a of am) {
    const ay = Math.round(aY(a.d));
    if (a.cebo) { px(x + w + 1, ay - 1, 3, 2, '#ffb347'); continue; }   // (te sigue a vos: corrida afuera, a tu lado)
    const cerca = a.d < CAMINO_CHOQUE;
    if (cerca && !tit) continue;
    px(x - 2, ay - 1, w + 4, 2, cerca ? '#ff3a2a' : P.warn);
  }
  // EL ROTULO DE ARRIBA: EXOCET (lo que se cuida)
  ctx.font = '6px monospace'; ctx.textAlign = 'center';
  const nom = L.nombre || 'EXOCET', tw = ctx.measureText(nom).width + 4;
  ctx.globalAlpha = 0.85; px(x + w / 2 - tw / 2, y - 10, tw, 8, '#0d1418'); ctx.globalAlpha = 1;
  ctx.fillStyle = '#f0efe6'; ctx.fillText(nom, x + w / 2, y - 4);
  // …Y LA PALABRA DE ABAJO: el estado de un vistazo
  const peligro = alMisil.length > 0, txt = peligro ? T('esc_amz') : T('esc_libre');
  const tw2 = ctx.measureText(txt).width + 4, yb = y + h + 2;
  ctx.globalAlpha = 0.85; px(x + w / 2 - tw2 / 2, yb, tw2, 8, peligro && tit ? '#5a1a12' : '#0d1418'); ctx.globalAlpha = 1;
  ctx.fillStyle = peligro ? '#ff5a3a' : '#7be08a'; ctx.fillText(txt, x + w / 2, yb + 6);
  ctx.textAlign = 'left';
}

/** LAS MARCAS EN EL MUNDO (5/12): lo que va al Exocet lleva corchetes ROJOS —eso es lo que hay que bajar—; lo que ya te
 *  sigue a vos (cebo), NARANJAS. Grilla de MUNDO, como drawPersec. */
export function drawAmenazasExo() {
  const L = snapshot();
  if (!L || L.tipo !== 'exocet') return;
  const tit = Math.sin(L.t * 12) > -0.3;
  for (const a of amenazasExocet(CAMINO_RANGO + 200)) {
    const o = a.o, s = proj(o.x, o.y !== undefined ? o.y : (o.h || 4) / 2, o.z);
    if (!(s.k > 0)) continue;
    const r = Math.max(4, Math.min(26, s.k * (o.type === 'jet' ? 5 : o.type === 'birds' ? 6 : 4.5)));
    const c = a.cebo ? '#ffb347' : a.d < CAMINO_CHOQUE && !tit ? '#ffffff' : '#ff3a2a', l = Math.max(2, r * 0.45);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = Math.round(s.x + sx * r), cy = Math.round(s.y + sy * r);
      px(sx < 0 ? cx : cx - l + 1, cy, l, 1, c);
      px(cx, sy < 0 ? cy : cy - l + 1, 1, l, c);
    }
  }
}

// EL PULSO — el overlay de la prueba de destreza (docs/sistemas/PLAN_EL_PULSO.md).
//
// Se dibuja ENCIMA del mundo 2D congelado: el mar, el horizonte y el buque creciendo son los del
// pasillo (drawApproachBarge) — este modulo NO los pinta. Lo que agrega es la cabina y la
// autopista de la secuencia.
//
// LA REGLA 3 DEL PLAN mandando en el layout: lo que viene SE VE VENIR. La secuencia entera esta
// en pantalla desde el primer cuadro y el cursor avanza sobre ella; nunca aparece un simbolo
// sorpresa de a uno. El jugador lee adelante, igual que lee el pasillo.
//
// Espacio de coordenadas: MUNDO (480×270, W/H de ctx.js) — es la capa donde vive la cabina.
import { ctx, W, H, PZ, px } from './ctx.js';
import { plane, cam } from '../core/state.js';
import { fuerzaUI, conUI } from './temblor.js';
import { drawAvionVuelo } from './squad.js';
import { proj } from '../core/fx.js';
import { P } from '../data/palette.js';
import { T } from '../core/i18n.js';
import { run } from '../core/run.js';
import { PULSO, TOK_GLIFO, PULSO_CINE, PULSO_CINTA, PULSO_IMPACTO, PULSO_TEATRO, EXO_INTRO } from '../data/pulso.js';
import { padInfo } from '../core/input.js';
import { bargeGeom } from './world.js';
import { drawExoPantalla } from './exo_pantalla.js';
import * as momRender from '../legacy/momentum_render.js';
import { drawCabina } from './cabina.js';
import { nuevoReguero, humear, MISIL } from './reguero.js';
import * as fuego from './fuego.js';
import { explotaEnPantalla } from './explosion_nueva.js';   // (23/12, UPGRADE)
import * as muni from './municion.js';
// QUE SUELTA EL AVION EN EL PREMIO. El plan del PULSO dice bombas («el arma son las bombas, no un
// misil», §3) y el catalogo horneado tiene las dos: cambiar de una a otra es esta palabra. Va en
// MISIL porque es lo que ya venia dibujado —fogonazo de motor y estela de propelente, que una
// bomba no tiene— y porque es como se lo nombra jugando.
const MUNI_FILA = muni.MISIL;

// DONDE APUNTA EL PULSO. Mismo contrato que el arena: es la mira del modo, y la cabina se acomoda
// sola para que su visor pintado caiga aca.
//
// APUNTA A LA MIRA PLENA (legacy/momentum_render.js): la unica Y en que la cabina sale ENTERA y de borde
// a borde. Estuvo en 150 —«el PULSO apunta mas abajo porque la autopista de tokens vive en la
// mitad de abajo»— y esa razon se murio sin que el numero se enterara: la autopista se mudo al
// CIELO (LANE_Y, aca abajo) y lo unico que quedaba de aquel 150 era una cabina achicada, despegada
// de los bordes y con el panel a medio salir del cuadro.
const COCKPIT_MIRA = momRender.MIRA_PLENA;

/** El glifo de un token. Los direccionales son FLECHAS: valen igual para una tecla y para un stick.
 *  El REMATE no — es un boton, y su nombre depende de con que estas jugando. Decia 'Z' siempre, asi
 *  que con joystick la prueba pedia una tecla que no ibas a apretar. `padInfo.id` esta vacio hasta
 *  que se toca un mando, y ahi vuelve a decir 'Z'. */
function glifo(k, exocet) {
  // (el Exocet se lanzo con ENTER, el gatillo de la mano derecha: el remate dice esa misma tecla)
  if (k === 'Z' && exocet && !padInfo.id) return 'ENTER';
  if (k !== 'Z' || !padInfo.id) return TOK_GLIFO[k] || k;
  return padInfo.kind === 'xbox' ? 'LB' : 'L1';
}
// LA AUTOPISTA SE FUE (14/9/2026). La secuencia entera quieta con un cursor encima se reemplazo
// por LA CINTA (abajo): las teclas vienen de la derecha y se frenan en el centro. `drawCompas` y
// su LANE_Y se borraron con ella — el rotulo de la maniobra sobrevive sobre la primera tecla de
// cada compas, que es lo unico que aquella pantalla decia y esta no.
// el buque arranca alrededor de y=56 en el mundo: la eleccion de blanco vive por encima de eso
const SKY_BOT = 60;

/** LOS PARAMETROS DE LA CABINA de este cuadro. Una sola vez, en un solo lado: los pide el dibujo
 *  y los pide `ventana()` (que corre ANTES, cuando todavia no se dibujo nada). Escritos dos veces
 *  se desincronizan en cuanto alguien mueva la mira o el `esc`. */
function cabinaW(c, t) {
  // `c` es la foto DEL DIRECTOR (systems/cine.js), no la del PULSO. Estuvo leyendose como `Q.cine`
  // y ese campo no existe —el snapshot del PULSO es el store, y la cinematica llega aparte, por
  // parametro— asi que `yOff` valia 0 SIEMPRE: el verbo `cam` del director bajaba la cabina en el
  // premio y no bajaba nada. Otra perilla muerta sin dar error.
  return { mom: { t: run.t }, t, mira: COCKPIT_MIRA, esc: PULSO_TEATRO.CABINA_ESC,
           yOff: c ? c.cam.off : 0 };
}

/** LA VENTANA: la Y en que termina el parabrisas — o sea, el alto de mundo que la cabina deja ver.
 *
 *  Existe porque el BUQUE se dibuja antes que la cabina (es mundo) y necesita saber contra que se
 *  esta encuadrando. Con la cabina a ancho pleno esto dejo de ser un detalle: la ventana bajo de
 *  170 a 136 px, y un buque dimensionado contra la PANTALLA queda medio metido abajo del tablero.
 *  Lo pide game.js y se lo pasa al sistema, que decide cuanto de ella llenar. */
export const ventana = (c, t) => momRender.cajaCabina(cabinaW(c, t)).vidrio;

// QUITAR — la caja REAL de la cabina del PULSO este cuadro. Sin esto, "la cabina sale chica" es
// una impresion sobre una captura y no un numero, y ya me hizo perder dos vueltas.
if (typeof window !== 'undefined') window.__cabdbg = () => {
  const w = window.__cabW;
  if (!w) return JSON.stringify({ error: 'todavia no se dibujo una cabina' });
  const c = momRender.cajaCabina(w);
  return JSON.stringify({ mira: w.mira, yOff: +(w.yOff || 0).toFixed(1), esc: w.esc,
    top: +c.top.toFixed(1), h: +c.h.toFixed(1), dw: +c.dw.toFixed(1), vidrio: +c.vidrio.toFixed(1) });
};

/** DONDE PEGO, en pantalla. Sale de la geometria que publico el que dibujo el buque
 *  (render/world.js) y no de una copia de la cuenta: si el buque escora o se hunde, el fuego
 *  escora y se hunde con el. Devuelve null si el buque no esta dibujado (no deberia pasar). */
function puntoImpacto(z) {   // `z` = PULSO_IMPACTO (era la zona elegida, hasta el 15/9)
  const g = bargeGeom(); if (!g) return null;
  const x = g.bx + (g.len / 2) * (z.hitU || 0);
  const y = g.by + g.uh * (z.hitV || 0);
  // el punto viaja con la ESCORA: misma rotacion que aplico world.js, alrededor de la flotacion
  const c = Math.cos(g.tilt || 0), s = Math.sin(g.tilt || 0);
  const dx = x - g.bx, dy = y - g.waterY;
  return { x: g.bx + dx * c - dy * s, y: g.waterY + dx * s + dy * c, uh: g.uh, g };
}

// CUANTOS. Son perillas de teatro y por eso viven aca y no en data/: no cambian ninguna regla, y
// el dia que haya una hoja de sprites para esto se reemplaza el dibujo sin tocar los numeros.
const FOCOS = 7, SOLDADOS = 9;
// EL EXOCET PEGA MAS FUERTE (autor, 16/10: "la explosion GRANDE sobre el barco donde impacte, y buena
// cantidad de fuego — pero no lo va a partir al medio"): el estallido del impacto, los focos de adentro y
// las llamas, multiplicados. El buque sigue entero: revienta por dentro y arde, como el Sheffield.
const EXO = { blast: 2.3, focos: 1.45, llamas: 7, ancho: 2.4, alto: 1.6 };

/** Un estallido: nucleo claro, bola caliente y esquirlas. Crece y se apaga con `p` (0..1).
 *
 *  LA BOLA VA POR FILAS de ancho variable — un circulo DENTADO, como todo lo redondo del juego.
 *  El primer intento la dibujaba con dos rectangulos grandes y a esta escala (el buque crece 2.4×)
 *  se veia literalmente un cuadrado naranja tapando media pantalla. */
function estallido(x, y, r0, p) {
  if (explotaEnPantalla(x, y, Math.max(2, r0 * 1.35), p, Math.round(r0 * 97 + 5))) return;
  const r = Math.max(2, r0 * (0.3 + p * 1.15));
  const a = Math.max(0, 1 - p);
  const rows = 9;
  for (let i = 0; i < rows; i++) {
    const f = (i / (rows - 1)) * 2 - 1;                       // -1..1 de arriba a abajo
    const w = Math.sqrt(Math.max(0, 1 - f * f)) * r;
    ctx.globalAlpha = a * (0.5 + 0.5 * (1 - Math.abs(f)));
    px(x - w, y + f * r * 0.85, w * 2, Math.max(1, r * 0.26), i % 2 ? '#e8842a' : '#c85a1e');
  }
  const cr = r * 0.42 * (1 - p * 0.5);                        // nucleo: lo ultimo en apagarse
  ctx.globalAlpha = a;
  px(x - cr, y - cr * 0.8, cr * 2, cr * 1.6, '#ffd479');
  if (p < 0.35) px(x - cr * 0.5, y - cr * 0.4, cr, cr * 0.8, '#fff6e0');
  ctx.globalAlpha = Math.max(0, 0.75 - p);
  for (let i = 0; i < 11; i++) {         // esquirlas: reparto fijo, sin azar (mismo cuadro siempre)
    const an = i * 2.399, d = r * (1.05 + (i % 3) * 0.45) * (0.4 + p);
    const s = Math.max(1, r * 0.09);
    px(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.7, s, s, i % 2 ? '#ffd479' : '#c8a06a');
  }
  ctx.globalAlpha = 1;
}

// UN REGUERO POR BOMBA. Viven aca y no en la bomba porque la ristra no son objetos: se recalcula
// entera cada cuadro desde el avance del tramo. El humo, en cambio, ES memoria — y esa memoria hay
// que guardarla en algun lado.
const REGS = [];
const regDe = i => (REGS[i] || (REGS[i] = nuevoReguero()));
/** Se tiran al entrar y al salir de la suelta: humo de la corrida anterior colgado en el aire es
 *  basura de otra vida, igual que el `salto` del propio reguero. */
const limpiarRegs = () => { REGS.length = 0; };

/** LOS CUATRO A-4C DETRAS DEL EXOCET (25/11, el autor: "cuando se lanza el misil los aviones SKYHAWK deben pasarme y
 *  perseguir el misil"): entran de atras de la camara, de a uno, por arriba y a los costados tuyos, se cierran sobre la
 *  linea del misil y se van achicando hacia el horizonte. `f` = avance de la suelta (0..1). */
const SKY_PASAN = [{ t0: 0.04, lado: -1, y: 2.2 }, { t0: 0.1, lado: 1, y: 3.0 }, { t0: 0.17, lado: -1, y: 4.4 }, { t0: 0.24, lado: 1, y: 5.0 }];
function drawSkyhawks(f) {
  // del mas lejano al mas cercano (pintor)
  const lista = SKY_PASAN.map(a => {
    const u = Math.max(0, Math.min(1, (f - a.t0) / 0.62));
    return { a, u, z: 1.5 + Math.pow(u, 1.35) * 190 };
  }).filter(e => e.u > 0).sort((p, q) => q.z - p.z);
  for (const { a, u, z } of lista) {
    // (13/12, el autor: "que se muevan como mi propio avion") un vaiven y un cabeceo propios, y la pose con la hoja fina
    // y la convencion del jugador (render/squad.js `pose`): se inclinan HACIA ADENTRO al cerrarse — antes, con el signo
    // de la hoja base, el ala que bajaba era la de afuera
    const ph = a.t0 * 37, tt = f * 14;
    const x = cam.x + a.lado * (9 - 6.5 * u) + Math.sin(tt * 1.3 + ph) * 0.5;
    const y = plane.y + a.y + u * 2 + Math.sin(tt * 1.9 + ph) * 0.35;
    const bank = -a.lado * 0.45 * (1 - u) + Math.sin(tt * 2.7 + ph) * 0.1;
    const pitch = 0.12 * (1 - u) + Math.cos(tt * 1.9 + ph) * 0.08;
    drawAvionVuelo('a4c', x, y, z, -a.lado * 0.35 * (1 - u), { bank, pitch });   // (los A-4C de la escolta, 6/12)
  }
}

/** LO QUE PASA AFUERA DEL VIDRIO durante el premio: la ristra, el estallido y el buque ardiendo.
 *  Se dibuja ANTES de la cabina — es mundo, y el canopy tiene que poder taparlo. */
function drawCineMundo(Q, c, t, cab) {
  // EL PUNTO DE IMPACTO ES UNO SOLO desde el 15/9: la zona se fue del juego (no se elige NI se
  // guarda). Lo que la cinematica necesita saber es donde poner el fuego, y eso es dato fijo.
  const z = PULSO_IMPACTO;
  const im = puntoImpacto(z); if (!im) return;
  const uh = Math.max(2, im.uh);

  // ---- LA RISTRA (plan §3: el arma son las bombas, no un misil). Salen de abajo del cuadro —de
  // la panza del avion, que esta detras de la cabina— y se ALEJAN hacia el buque: encogen. Es el
  // unico tramo del modo en que el jugador no hace nada, y es a proposito: es el silencio.
  if (c.parte !== 'suelta') limpiarRegs();
  else {
    // DE DONDE SALEN. En tercera, DEL AVION. En cabina salen de DEBAJO DEL MORRO — y "debajo del
    // morro" es el borde de abajo del parabrisas, no el borde de abajo de la pantalla: naciendo
    // ahi la ristra aparecia ya lanzada, de atras del tablero, y el playtest pidio verla SALIR.
    // Por eso la caja de la cabina se calcula antes de dibujar nada (momRender.cajaCabina).
    const chase = c.cam.modo === 'chase';
    const nB = Q.bombas || PULSO_CINE.BOMBAS;   // la mision dice cuantos (el Sheffield: uno)
    const sp = chase ? proj(plane.x, plane.y, PZ)
      : { x: W / 2, y: (cab ? cab.vidrio : H) - 2 };
    // LA TRAYECTORIA de la bomba `i` en su avance `p`, para poder pedirsela tambien a la estela.
    // EL EXOCET (16/10) no cae: baja al agua enseguida y va RECTO, al ras. Errado, va a un punto al
    // costado del buque, sobre el horizonte vacio.
    const meta = Q.errado ? { x: im.x + (im.x < W / 2 ? 1 : -1) * W * 0.32, y: im.y + 4 } : im;
    const vuelo = (i, p) => {
      const x0 = sp.x + (i - (nB - 1) / 2) * 8;
      return {
        x: x0 + (meta.x - x0) * p,
        // la bomba: parabola, sube un pelo al salir y despues cae sobre el blanco. El Exocet: se asienta
        // al ras en el primer tramo y de ahi va derecho
        y: Q.exocet ? sp.y + (meta.y - sp.y) * Math.min(1, p * 1.6 + p * p * 0.2)
          : sp.y + (meta.y - sp.y) * (p * p * 0.65 + p * 0.35),
        // ARRANCAN GRANDES: salen de al lado tuyo. Con 4 px la ristra nacia ya del tamaño que
        // tiene a medio camino y no se leia como algo que sale — se leia como algo que aparece.
        // (el Exocet se achica menos: es un misil de 5 m con su estela, y se lo tiene que seguir con la vista)
        s: Math.max(1, PULSO_CINE.BOMBA_R * (1 - p * (Q.exocet ? 0.7 : 0.86))),
      };
    };
    // (EL INVINCIBLE, `Q.despide`: la suelta dura toda la cinematica y el misil se pierde hacia el horizonte sin llegar)
    const fp = c.fParte || 0, avanceMisil = Q.despide ? Math.min(0.96, fp * 1.25) : fp * 1.35;
    for (let i = 0; i < nB; i++) {
      // el avance del tramo lo da el director (`fParte`): el render no necesita saber cuanto dura
      const p = Math.max(0, Math.min(1, avanceMisil - i * 0.11));
      if (p <= 0) continue;
      // LA ESTELA, primero (va DEBAJO de la bomba): el humo que deja al salir. Es EL REGUERO —
      // la misma mecanica que el humo de tobera y los vortices de punta del avion (render/
      // reguero.js), en su version de misil: mas grande y blanca.
      //
      // Estuvo muestreando la trayectoria hacia atras cuadro a cuadro y se veia bien, pero era una
      // cuarta estela hecha a mano en un cuarto archivo. El reguero, ademas, deja el humo DONDE EL
      // ARMA PASO en vez de recalcularlo desde donde esta ahora: por eso se abre y se deshilacha
      // como humo en vez de acompañar rigido al proyectil.
      const b = vuelo(i, p);
      if (!Number.isFinite(b.x + b.y + b.s)) continue;   // (el primer cuadro del premio, sin blanco medido todavia)
      humear(regDe(i), b.x, b.y, Object.assign({ t, f: 1 - p * 0.4, on: p < 0.97, corta: true }, MISIL));
      // EL PROYECTIL, del sprite horneado (tools/bake_ammo.html). `caja` es alto de frame y el
      // proyectil ocupa como dos tercios, asi que se pide mas grande que el rectangulo que habia.
      //
      // SE LO VA VIENDO DE COSTADO: sale de cola —te lo ves alejarse por el eje— y a medida que se
      // va lo agarras de tres cuartos. Eso es `v`, y es lo unico que un proyectil hace en pantalla.
      //
      // SI LA HOJA NO CARGO, la receta vieja: cuerpo oscuro con el canto claro. No se borro por lo
      // de siempre — un asset que falta no puede dejar la ristra invisible.
      if (!muni.dibujar(MUNI_FILA, Math.min(1, p * 0.85), b.x, b.y - b.s * 0.1, b.s * 3)) {
        px(b.x - b.s / 2, b.y - b.s, b.s, b.s * 2, '#232a2f');
        px(b.x - b.s / 2, b.y - b.s, b.s, Math.max(1, b.s * 0.45), '#7c8b94');
      }
      // EL MOTOR, mientras dura: el fogonazo que la empuja los primeros metros. Es lo que convierte
      // "un punto que se aleja" en "algo que acaba de salir de abajo tuyo".
      if (p < 0.3) {
        const fl = (1 - p / 0.3) * b.s;
        ctx.globalAlpha = 0.9 - p / 0.4;
        px(b.x - fl * 0.4, b.y + b.s * 0.6, fl * 0.8, fl * 1.5, '#ffd479');
        px(b.x - fl * 0.22, b.y + b.s * 0.6, fl * 0.44, fl, '#fff6e0');
        ctx.globalAlpha = 1;
      }
    }
  }

  if (Q.despide && c.parte === 'suelta') drawSkyhawks(c.fParte);

  // ---- EL IMPACTO y lo que sigue: el fuego no se apaga cuando termina el compas del estallido,
  // se queda ardiendo toda la muerte.
  if (c.parte === 'impacto' || c.parte === 'muerte') {
    const pi = c.parte === 'impacto' ? c.fParte : 1;
    if (pi < 1) estallido(im.x, im.y, uh * 0.95 * z.blast * Q.clase.blast * (Q.exocet ? EXO.blast : 1), pi);
    // FOGONAZO a pantalla completa en los primeros cuadros: la pantalla se lava, como en la
    // cabina de verdad. Dura poquisimo — es un golpe, no un fundido.
    if (c.parte === 'impacto' && c.tParte < 0.13) {
      ctx.globalAlpha = 0.75 * (1 - c.tParte / 0.13);
      ctx.fillStyle = '#fff6e0'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }
  if (c.parte === 'muerte') {
    const humo = z.humo * Q.clase.humo;
    // ---- REVIENTA POR DENTRO (pedido de Matias, 8/2026) ----
    // El buque NO se parte ni se va a pique: se llena de estallidos. Varios focos repartidos a lo
    // largo del casco CERCA del impacto, cada uno con su retardo — la misma lectura que la cadena
    // de D4: uno por vez y no todos juntos, que se leeria como una sola explosion mas grande.
    //
    // TODO DETERMINISTA (trampa §1.3 del repo): las posiciones y los retardos salen del INDICE con
    // aritmetica de primos, no de `Math.random()` por cuadro. Con azar por cuadro los focos
    // saltarian de lugar en cada frame y seria ruido, no una nave reventando.
    for (let i = 0; i < FOCOS; i++) {
      const t0 = 0.10 + i * 0.26 + ((i * 53) % 7) / 55;          // cuando le toca a este foco
      const pf = (c.tParte - t0) / 0.7;
      if (pf <= 0 || pf >= 1) continue;
      // repartidos a lo largo del casco, con mas densidad CERCA del impacto (el sesgo al cubo)
      const u = (((i * 37) % 13) / 13 - 0.5) * 2;
      const fx2 = im.x + u * u * u * im.g.len * 0.30;
      const fy2 = im.y + (((i * 29) % 5) / 5 - 0.5) * uh * 0.85;
      // RECORTADO EN LA FLOTACION, como el casco: sin esto los focos bajos se pintan mar adentro
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, W, im.g.waterY + uh * 0.5); ctx.clip();
      // EL TAMAÑO: comparable al estallido del impacto (0.95·uh), no un poperío. Con 0.34-0.61 se
      // veian pops chiquitos contra un buque que en el premio llena la ventana — y lo que se pide
      // aca es que el barco REVIENTE, no que chisporrotee.
      estallido(fx2, fy2, uh * (0.58 + ((i * 17) % 4) * 0.13) * z.blast * (Q.exocet ? EXO.focos : 1), pf);
      ctx.restore();
    }
    // ---- LOS QUE SALEN DESPEDIDOS ----
    // Es lo que convierte una explosion en una tripulacion. Van chiquitos y en silueta: a esta
    // escala una figura de tres pixeles tumbando dice "habia gente" sin volverse un gag.
    for (let i = 0; i < SOLDADOS; i++) {
      const t0 = 0.22 + ((i * 41) % 9) / 9 * 0.9;
      const ps = (c.tParte - t0) / 1.25;
      if (ps <= 0 || ps >= 1) continue;
      const lado = i % 2 ? 1 : -1;
      const sx = im.x + (((i * 23) % 11) / 11 - 0.5) * im.g.len * 0.34;
      // ARCO: sale para arriba y para afuera, y la gravedad lo baja. Cae AL AGUA, que es donde
      // termina cualquiera que sale volando de un barco.
      const vy0 = uh * (1.5 + ((i * 13) % 5) * 0.28);
      const x = sx + lado * ps * uh * (1.1 + ((i * 7) % 3) * 0.35);
      const y = im.y - vy0 * ps + uh * 4.6 * ps * ps;
      if (y > im.g.waterY + uh * 0.3) continue;               // ya se lo trago el mar
      ctx.globalAlpha = 0.9;
      const sw = Math.max(1, uh * 0.13), sh2 = Math.max(1, uh * 0.3);
      // TUMBA: gira mientras cae — un cuerpo que cae derecho se lee como un poste
      const gir = ps * 9 * lado;
      ctx.save(); ctx.translate(x, y); ctx.rotate(gir);
      px(-sw / 2, -sh2 / 2, sw, sh2, '#3d4436');                    // cuerpo
      px(-sw / 2, -sh2 / 2, sw, Math.max(1, sh2 * 0.3), '#5a6350');  // casco/espalda al sol
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    // EL SEGUNDO ESTALLIDO (solo el polvorin): mas grande que el primero y desde la flotacion
    // la MARCA que dejo la timeline al volar la santabarbara: cuanto hace que estallo
    const tSec = c.marcas.sec === undefined ? -1 : c.t - c.marcas.sec;
    if (tSec >= 0) {
      const ps = Math.min(1, tSec / 0.9);
      if (ps < 1) {
        // RECORTADO EN LA FLOTACION, igual que el casco: sin esto la bola se pintaba mar adentro
        // y a esta escala quedaba una plancha naranja abajo del agua.
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, W, im.g.waterY + uh * 0.7); ctx.clip();
        estallido(im.x, im.g.waterY - uh * 0.5, uh * 1.55 * z.blast, ps);
        ctx.restore();
      }
    }
    // FUEGO: lengua que titila en el punto de impacto (y en la flotacion si volo la carga)
    const fw = uh * (0.7 + humo * 0.5) * (Q.exocet ? EXO.ancho : 1);
    // las LLAMAS horneadas (render/fuego.js): tres focos desfasados a lo ancho del impacto (con el
    // Exocet, siete: el incendio que se llevo al Sheffield)
    let horneado = false;
    const nLl = Q.exocet ? EXO.llamas : 3, kAlto = Q.exocet ? EXO.alto : 1;
    for (let i = 0; i < nLl; i++) {
      const centro = Math.abs(i - (nLl - 1) / 2) < 1 ? 0.6 : ((i * 7) % 3) * 0.25;
      horneado = fuego.llama(im.x - fw / 2 + (i + 0.5) * fw / nLl, im.y + uh * 0.15,
        uh * (1.7 + centro + humo * 0.4) * kAlto, t, i * 5 + 1) || horneado;
    }
    for (let i = 0; i < 7 && !horneado; i++) {
      const fl = Math.abs(Math.sin(t * (7 + i) + i * 1.7));
      ctx.globalAlpha = 0.5 + fl * 0.4;
      px(im.x - fw / 2 + (i / 7) * fw, im.y - uh * 0.8 * fl - 1,
        Math.max(1, fw / 6), Math.max(1, uh * (0.5 + fl * 0.9)), i % 2 ? '#e8842a' : '#ffd479');
    }
    ctx.globalAlpha = 1;
    // COLUMNA DE HUMO: sube y deriva. Es lo que se ve de un buque tocado a kilometros, y lo que
    // hace que la muerte del logistico (humo 1.7) no se confunda con la del radar (0.55).
    //
    // VA NEGRA Y OPACA. El primer intento fue gris al 34% y sobre el cielo encapotado del
    // Atlantico no se veia NADA: el humo de un buque ardiendo es lo mas oscuro del cuadro, no una
    // veladura. La transparencia se guarda para la punta de la columna, que es donde se deshace.
    const n = Math.round(11 * humo);
    for (let i = 0; i < n; i++) {
      const f = i / Math.max(1, n - 1);
      const sube = Math.min(1, c.tParte * (0.9 + humo * 0.5)) * f;
      const sw = uh * (0.8 + f * 3.2) * humo;
      ctx.globalAlpha = 0.92 - f * 0.62;
      const hx = im.x + Math.sin(t * 0.7 + i * 1.3) * uh * 1.1 + sube * uh * 3.4;
      const hy = im.y - sube * uh * 13 - uh;
      // la BOCANADA horneada (render/fuego.js); el cuadrado de siempre si la hoja no esta
      if (!fuego.humo(hx, hy + sw * 0.42, sw * 1.35, i * 3)) px(hx - sw / 2, hy, sw, Math.max(2, sw * 0.85), i % 3 ? '#171b1f' : '#2b3238');
    }
    ctx.globalAlpha = 1;
  }
}

/** SAL SECA EN EL VIDRIO (Q5). Volaste dos mil metros a ras del Atlantico: el canopy tiene el mar
 *  encima. Va DESPUES de la cabina —esta del lado de adentro del vidrio, entre el ojo y el mundo—
 *  y con posiciones FIJAS: si titilara seria nieve, y la sal esta seca y quieta.
 *
 *  Es teatro puro: no informa nada. Justamente por eso es de Q5 (§5: «tension sin leer nada»). */
function drawSal(y0, y1) {
  const alto = Math.max(6, y1 - y0 - 8);
  for (let i = 0; i < PULSO_TEATRO.SAL; i++) {
    // reparto determinista (dos primos y el modulo): la misma sal toda la prueba, y la misma en
    // cada partida — es una marca del avion, no un efecto que se re-sortea
    const fx = ((i * 97) % 101) / 101, fy = ((i * 37) % 53) / 53;
    // DENTRO DE LA FRANJA DE VIDRIO, y acumulada ARRIBA, que es donde seca el viento. Estuvo
    // medida contra el borde de arriba de la cabina y nada mas — cuando la cabina paso a arrancar
    // en y=0 toda la sal se apilo en un renglon de un pixel. Un efecto que no falla, solo
    // desaparece, es el que mas tarda en descubrirse.
    const y = y0 + 4 + Math.pow(fy, 1.6) * alto;
    const x = 14 + fx * (W - 28);
    ctx.globalAlpha = 0.09 + (i % 3) * 0.045;
    px(x, y, 1 + (i % 2), 1, '#dfe8ee');
  }
  ctx.globalAlpha = 1;
}

/** EL AGUA EN EL VIDRIO. Volando a ras el mar SALTA: el canopy se llena de gotas que el viento
 *  estira hacia atras y hacia los costados. Es lo que separa "vuelo bajo" de RASANTE, y es la mitad
 *  del modo — el juego se llama asi.
 *
 *  Va en la cabina (no hay vidrio en tercera) y su densidad sale de la ALTURA: a 2 m es un manto,
 *  a 7 no queda nada. El reparto es determinista y lo que se mueve es la FASE — el agua corre por
 *  el vidrio, no titila (misma regla que la sal seca: `Math.random()` por cuadro es nieve).
 */
// SONDA (QUITAR antes de publicar): cuantas gotas quedaron DENTRO del cuadro el ultimo cuadro
// dibujado. Existe porque este efecto ya se murio dos veces en silencio —una porque nadie lo
// llamaba y otra porque quedo apuntando a una geometria de cabina que ya no existia, dibujando
// arriba del borde de arriba— y las dos veces se descubrio jugando, no midiendo. Un efecto que no
// falla y solo DESAPARECE necesita que alguien lo cuente.
let aguaN = 0;
if (typeof window !== 'undefined') window.__vidrio = () => aguaN;
// …y LA CAJA de la cabina tal como quedo este cuadro. Tres cosas dependen ya de esta geometria —el
// agua del vidrio, la ristra que sale de abajo del morro y el encuadre del buque— y ninguna se
// puede discutir sin poder leerla.
let cajaUlt = null;
if (typeof window !== 'undefined') window.__cabina = () => JSON.stringify(cajaUlt);

function drawAguaVidrio(y0, y1, alt, t) {
  aguaN = 0;
  const d = Math.max(0, 1 - alt / PULSO_TEATRO.AGUA_ALT);   // 0 arriba del techo, 1 pegado al agua
  if (d <= 0.02) return;
  const alto = Math.max(10, y1 - y0 - 6);
  const n = Math.round(PULSO_TEATRO.AGUA * d);
  for (let i = 0; i < n; i++) {
    const fa = ((i * 61) % 97) / 97, fb = ((i * 43) % 71) / 71, fc = ((i * 29) % 59) / 59;
    // CADA GOTA TIENE SU LUGAR EN EL VIDRIO. El primer intento las hacia salir todas de un punto
    // en el centro y abrirse en abanico: a esa altura el centro del cuadro es JUSTO donde esta el
    // buque, asi que el agua se leia como si la escupiera el blanco. Mismo error que las lineas de
    // velocidad naciendo en el punto de fuga, y misma correccion — repartidas de entrada.
    const x0 = 8 + fa * (W - 16);
    const lado = (x0 - W / 2) / (W / 2);          // -1 izquierda · 1 derecha
    // CORREN hacia arriba y hacia afuera: el agua pega abajo del parabrisas y el aire la arrastra
    // por encima del canopy. La fase avanza con el tiempo y se envuelve; las de los costados corren
    // mas rapido, que es donde el viento pega de lleno.
    const v = 0.5 + Math.abs(lado) * 0.8 + fc * 0.45;
    const p = (fb + t * v) % 1;                   // 0 recien salpicada · 1 llegando al borde
    const x = x0 + lado * p * 44;
    // TODO adentro de la franja de vidrio que publica la cabina: fuera de ahi no hay vidrio donde
    // pegarse, hay tablero — o directamente el borde del cuadro.
    const y = y1 - 2 - p * alto;
    const L = 2 + p * 7 * (0.4 + Math.abs(lado));
    // DOS TONOS, misma razon que las gotas de lluvia de la cabina: el parabrisas tiene cielo CLARO
    // arriba y mar OSCURO abajo, y un reguero de un solo tono claro desaparece contra el cielo.
    ctx.globalAlpha = (0.30 + (i % 3) * 0.13) * d * (1 - p * 0.45);
    if (y >= 0 && y <= H && x > -L && x < W) aguaN++;
    px(x, y + 1, Math.max(1, L), 1, '#41707f');       // sombra: la gota tiene cuerpo
    px(x, y, Math.max(1, L), 1, '#cfe6f0');
    if (i % 2 === 0) px(x + L, y, 2, 1, '#eaf6ff');   // la cabeza de la gota, mas clara
  }
  ctx.globalAlpha = 1;
}


// ---------------- LA CINTA (pedido del 14/9/2026) ----------------
// Las teclas entran desde la derecha, se frenan en el CENTRO dibujadas como la tecla que hay que
// apretar, y al acertarlas se acumulan a la izquierda bajo PULSO DE ATAQUE. Debajo de la del
// centro corre la barra del tiempo que queda.
//
// Todo esto se dibuja SOBRE EL VELO, asi que no pelea con el buque ni con la cabina: durante la
// prueba el mundo es fondo. Es el MISMO velo del dialogo en vuelo, a proposito — el jugador ya
// aprendio que cuando la pantalla se oscurece asi, lo que importa esta escrito encima.
const CINTA_Y = 118;              // altura de la cinta: el centro util, arriba del tablero
const ACUM_X = 22, ACUM_Y = 44;   // esquina del acumulador de la izquierda

/** UNA TECLA dibujada como tecla: marco, cuerpo y el glifo adentro.
 *
 *  `est`: 'viene' | 'ahora' | 'ok' | 'mal'.  `k` (0..1) es el avance de SU animacion:
 *    · en 'ahora' es el LATIDO — y no es un seno suelto: viene del corazon (Q.hb), asi que la
 *      tecla late al mismo ritmo que el pulso del piloto, que acelera con el margen que se va.
 *      Que la cosa que hay que apretar lata con el que la aprieta es todo el modo en un detalle.
 *    · en 'ok' es el destello del acierto (verde, con golpe de tamaño)
 *    · en 'mal' es la ROTURA: el filamento que parpadea y se apaga. */
function tecla(cx, cy, lado, g, est, k) {
  const ahora = est === 'ahora', mal = est === 'mal', ok = est === 'ok';
  const C = PULSO_CINTA;

  // ---- EL ERROR: LA LUZ QUE SE ROMPE. Tres tramos, y cada uno dice una cosa distinta:
  //   0.00-0.15  el fogonazo: rojo pleno, la tecla salta de tamaño y tiembla fuerte
  //   0.15-0.55  el filamento fallando: parpadeo ERRATICO (no un seno — un seno es una pulsacion
  //              sana), cada vez mas apagado y con el temblor decayendo
  //   0.55-1.00  se apaga: del rojo al gris muerto, quieta
  // Sin los tres tramos era un fundido rojo, que se lee como "se puso roja" y no como "se rompio".
  let tx = 0, ty = 0, alfa = 1, escala = 1;
  if (mal) {
    const tiembla = Math.max(0, 1 - k / 0.55) * C.ROJO_TIEMBLA * fuerzaUI();
    // temblor ERRATICO: dos senos de frecuencias sin relacion armonica, que es lo que hace que no
    // se lea como una vibracion prolija sino como algo que se sacude roto
    tx = (Math.sin(k * 97) + Math.sin(k * 53.7)) * 0.5 * tiembla;
    ty = (Math.sin(k * 71.3) + Math.sin(k * 41.1)) * 0.5 * tiembla * 0.7;
    if (k < 0.15) escala = 1 + (1 - k / 0.15) * 0.3;
    else if (k < 0.55) {
      // el parpadeo: encendida/apagada en tramos desiguales. `k*31` sin redondear da tramos de
      // largo variable — un filamento no parpadea a compas.
      const f = (k * 31) % 1;
      alfa = f > 0.45 ? 1 : 0.25;
    }
  } else if (ok) {
    // el golpe del acierto: la tecla se agranda de un saque y se desinfla
    escala = 1 + (1 - k) * (1 - k) * C.OK_POP;
  }

  const r = lado * escala / 2;
  const x = cx + tx, y = cy + ty;
  // muerto = el gris al que se apaga la rota; el rojo se mezcla hacia el en el ultimo tramo
  const apagado = mal && k > 0.55 ? Math.min(1, (k - 0.55) / 0.45) : 0;
  const mezcla = (a, b, f) => {
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = sh => Math.round(((A >> sh) & 255) + (((B >> sh) & 255) - ((A >> sh) & 255)) * f);
    return '#' + (((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16)).slice(1);
  };
  const cuerpo = mal ? mezcla('#7a1d1d', '#161c21', apagado)
    : ok ? mezcla('#1f5c3a', '#243a34', k)
      : ahora ? '#e8e3d6' : '#1b242b';
  const borde = mal ? mezcla('#ff4d4d', '#2e3a42', apagado)
    : ok ? mezcla('#5fe0a0', '#5f7a72', k)
      : ahora ? P.accent : '#3a4954';

  // ---- EL HALO. En la activa es el LATIDO (viene del corazon); en el acierto, la onda verde que
  // sale disparada; en el error, el fogonazo rojo del primer cuadro.
  if (ahora || (ok && k < 1) || (mal && k < 0.35)) {
    const col = mal ? '#ff4d4d' : ok ? '#5fe0a0' : P.accent;
    const a = mal ? (1 - k / 0.35) * 0.5 : ok ? (1 - k) * 0.45 : 0.14 + k * 0.24;
    const crece = ok ? (1 - (1 - k) * (1 - k)) * lado * 0.9 : mal ? (k / 0.35) * lado * 0.5 : 3;
    ctx.globalAlpha = Math.max(0, a);
    px(x - r - 3 - crece, y - r - 3 - crece, lado * escala + 6 + crece * 2, lado * escala + 6 + crece * 2, col);
    ctx.globalAlpha = 1;
  }

  ctx.globalAlpha = (est === 'viene' ? 0.72 : 1) * alfa;
  px(x - r, y - r, lado * escala, lado * escala, borde);
  px(x - r + 1, y - r + 1, lado * escala - 2, lado * escala - 2, cuerpo);
  const fs = Math.max(5, Math.round(lado * (g.length > 3 ? 0.26 : g.length > 1 ? 0.38 : 0.58)));
  ctx.textAlign = 'center';
  ctx.font = 'bold ' + fs + 'px monospace';
  ctx.fillStyle = mal ? mezcla('#ffd9d9', '#3a4954', apagado)
    : ok ? '#dfffe9' : ahora ? '#0a0e11' : P.dim;
  ctx.fillText(g, x, y + fs * 0.36);
  ctx.globalAlpha = 1;

  // ---- LAS ESQUIRLAS del filamento, solo en el primer tramo de la rotura: lo que salta cuando
  // algo se parte. Reparto fijo (sin azar): el mismo cuadro dibuja siempre lo mismo.
  if (mal && k < 0.5) {
    ctx.globalAlpha = Math.max(0, 1 - k / 0.5) * 0.9;
    for (let i = 0; i < C.ROJO_CHISPAS; i++) {
      const an = i * 2.399, d = lado * (0.55 + (i % 3) * 0.22) * (0.4 + k * 2.4);
      px(x + Math.cos(an) * d, y + Math.sin(an) * d, 2, 2, i % 2 ? '#ff8a8a' : '#ffd479');
    }
    ctx.globalAlpha = 1;
  }
}

// ---------------- LA PANTALLITA DEL EXOCET (23/11, el autor) ----------------
// "Que cada tecla que yo ponga aparezca arriba una pantallita medio digital verde que vaya poniendo CHECKS de
// 'DISTANCIA LISTA, POTENCIA LISTA'… supongamos acierto 1 llena 1/3 de barra, 3 aciertos llena barra". Arriba, un
// visor de fosforo verde con un renglon por item (su barra en celdas, una por tecla, y el ✓ LISTA); debajo, el rotulo
// LANZAMIENTO DE EXOCET y que hay que hacer. La cinta de teclas sigue donde estaba: es la misma mano.
const EXO_PANT = {
  VELO: '#070a0d7a',                 // el velo de la prueba, mas liviano: la cabina se ve
  X: W / 2 - 118, Y: 10, W: 236, FILA: 15,
  FONDO: '#031208', BORDE: '#1e6a3a', LUZ: '#6dff9e', MEDIA: '#2f8f55', APAGADA: '#0d2e1a',
};
// LA CRUCETA, ARRIBA A LA DERECHA DEL VISOR (25/11, el autor: "que sea con las flechas. Aclarar arriba las crucetas y
// marcarlas como si se estuviesen clickeando"): las cuatro flechas en cruz. La que toca late; la que apretas se HUNDE
// —verde si era, roja si no—. Debajo, las FALLAS que quedan (el Exocet perdona tres).
const CRUZ = { X: W / 2 + 165, Y: 38, L: 14, HUNDE_T: 0.16, ROJO_PERDON: 0.4 };
const CRUZ_BRAZO = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
function drawCruceta(Q, toks, t) {
  const C = CRUZ, L = C.L;
  const tk = toks[idxDe(Q)], toca = tk && CRUZ_BRAZO[tk.tok] ? tk.tok : null;
  ctx.textAlign = 'center'; ctx.font = 'bold 7px monospace'; ctx.fillStyle = EXO_PANT.LUZ;
  ctx.fillText(padInfo.id ? T('pulso_cruceta') : T('pulso_flechas'), C.X, C.Y - L * 1.5 - 5);
  px(C.X - L / 2, C.Y - L / 2, L, L, '#0d1418');   // el centro de la cruz
  const hunde = Q.cruzT != null && Q.cruzT < C.HUNDE_T;
  for (const k in CRUZ_BRAZO) {
    const [dx, dy] = CRUZ_BRAZO[k];
    const apretada = hunde && (Q.cruzTok === k || Q.cruzTok === k.toUpperCase());
    const late = toca === k && !apretada ? 0.5 + 0.5 * Math.sin(t * 12) : 0;
    const off = apretada ? 1 : 0;   // apretada: baja un pixel y pierde la sombra, como un boton de verdad
    const x = C.X + dx * L - L / 2, y = C.Y + dy * L - L / 2;
    if (!apretada) px(x, y + 2, L, L, '#05080a');   // la sombra del boton
    px(x, y + off, L, L, apretada ? (Q.cruzOk ? '#2f8f55' : '#a3262a') : toca === k ? '#e8e3d6' : '#1b242b');
    if (late) { ctx.globalAlpha = late * 0.35; px(x - 1, y - 1, L + 2, L + 2, P.accent); ctx.globalAlpha = 1; }
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = apretada ? '#fff' : toca === k ? '#10161a' : P.dim;
    ctx.fillText(TOK_GLIFO[k], x + L / 2, y + off + L / 2 + 3);
  }
  // LAS FALLAS: tres luces que se apagan con cada error perdonado
  const quedan = Math.max(0, Q.perdon - Q.errs), y0 = C.Y + L * 1.5 + 8;
  ctx.font = '6px monospace'; ctx.fillStyle = P.dim;
  ctx.fillText(T('pulso_fallas'), C.X, y0);
  for (let i = 0; i < Q.perdon; i++) px(C.X - (Q.perdon * 7 - 2) / 2 + i * 7, y0 + 3, 5, 5, i < quedan ? P.warn : '#2e3c45');
}
/** El indice de la tecla que toca (el mismo que systems/pulso.js idxCinta, contado desde la foto). */
function idxDe(Q) {
  let n = 0;
  for (let b = 0; b < Q.bi && b < Q.bars.length; b++) n += Q.bars[b].toks.length;
  return n + Q.ti;
}
function drawExoPanel(Q, items, t) {
  const E = EXO_PANT, h = 4 + items.length * E.FILA;
  // el visor: marco, vidrio y las lineas de barrido del fosforo
  px(E.X - 2, E.Y - 2, E.W + 4, h + 4, '#0a0f0c');
  px(E.X - 1, E.Y - 1, E.W + 2, h + 2, E.BORDE);
  px(E.X, E.Y, E.W, h, E.FONDO);
  ctx.globalAlpha = 0.18;
  for (let y = E.Y + 1; y < E.Y + h; y += 2) px(E.X, y, E.W, 1, '#000');
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left'; ctx.font = 'bold 7px monospace';
  // el cursor del sistema, titilando en el renglon que se esta cargando
  const actual = items.findIndex(it => it.f < 1);
  items.forEach((it, i) => {
    const y = E.Y + 10 + i * E.FILA, listo = it.f >= 1, carga = i === actual;
    ctx.fillStyle = listo ? E.LUZ : carga ? E.LUZ : E.MEDIA;
    ctx.fillText((carga && Math.sin(t * 9) > 0 ? '>' : ' ') + it.label, E.X + 6, y);
    // LA BARRA: una celda por tecla, se prende con cada acierto
    const n = it.n || 3, cw = 70 / n - 2, bx = E.X + 86;
    for (let c = 0; c < n; c++) {
      const on = it.f * n >= c + 1 - 1e-6;
      px(bx + c * (cw + 2), y - 6, cw, 7, on ? E.LUZ : E.APAGADA);
      if (on) { ctx.globalAlpha = 0.25; px(bx + c * (cw + 2) - 1, y - 7, cw + 2, 9, E.LUZ); ctx.globalAlpha = 1; }
    }
    ctx.fillStyle = listo ? E.LUZ : E.MEDIA;
    ctx.fillText(listo ? '✓ ' + T(it.key === 'rumbo' ? 'exo_listo' : 'exo_lista') : '- - -', bx + n * (cw + 2) + 6, y);
  });
  // EL ROTULO, debajo del visor: que es esto y que hay que hacer
  ctx.textAlign = 'center';
  ctx.font = 'bold 11px monospace'; ctx.fillStyle = '#ffffff';
  ctx.fillText(T('exo_titulo'), W / 2, E.Y + h + 16);
  ctx.font = '7px monospace'; ctx.fillStyle = E.LUZ;
  ctx.fillText(T('exo_sub'), W / 2, E.Y + h + 27);
}

/** La prueba entera: acumulador, cinta, tecla del centro y barra de tiempo. */
function drawCinta(Q, toks, t) {
  if (!toks.length) return;
  const C = PULSO_CINTA;

  // ---- PULSO DE ATAQUE: lo ya acertado, acumulandose a la izquierda. Es el unico registro de
  // cuanto llevas hecho, y por eso crece hacia la derecha y no se borra nunca.
  ctx.textAlign = 'left';
  ctx.font = 'bold 7px monospace'; ctx.fillStyle = P.dim;
  // (en el Exocet lo hecho lo lleva la pantallita verde: ni rotulo ni acumulador)
  if (!Q.exocet) ctx.fillText(T('pulso_ataque'), ACUM_X, ACUM_Y - 10);
  const hechos = Math.min(toks.length, Math.floor(Q.ci + 0.001));
  for (let i = 0; i < (Q.exocet ? 0 : hechos); i++) {
    // la ULTIMA acertada sigue destellando mientras dure su golpe; las viejas van apagadas (k=1)
    const k = i === Q.okIdx ? Math.min(1, Q.okT / C.OK_T) : 1;
    tecla(ACUM_X + C.ACUM / 2 + i * C.ACUM_PASO, ACUM_Y, C.ACUM, glifo(toks[i].tok), 'ok', k);
  }

  // ---- LA CINTA: lo que viene, entrando por la derecha. La posicion sale del cursor ANIMADO, asi
  // que al acertar la fila entera CORRE un lugar en vez de saltar.
  for (let i = hechos; i < toks.length; i++) {
    const d = i - Q.ci;
    const cx = W / 2 + d * C.PASO;
    if (cx > W + 30) break;                       // todavia no entro al cuadro
    // (en el Exocet la falla perdonada destella roja un momento y la tecla vuelve: hay que apretarla igual)
    const errada = Q.errIdx === i && (Q.fase !== 'prueba' || Q.errT < CRUZ.ROJO_PERDON);
    const est = errada ? 'mal' : d < 0.5 ? 'ahora' : 'viene';
    const lado = est === 'viene' ? C.CHICA : C.TECLA;
    // EL LATIDO DE LA ACTIVA SALE DEL CORAZON, no de un seno propio: `Q.hb` es el reloj del
    // pulso del piloto y `Q.hbPer` su periodo, asi que la tecla late mas rapido a medida que el
    // margen se va. La cosa que hay que apretar late con el que la aprieta.
    const k = errada ? Math.min(1, Q.errT / (Q.fase === 'prueba' ? CRUZ.ROJO_PERDON : C.ROJO_T))
      : est === 'ahora' ? Math.max(0, 1 - Q.hb / Math.max(0.05, Q.hbPer || 0.95)) : 0;
    tecla(cx, CINTA_Y, lado, glifo(toks[i].tok, Q.exocet), est, k);
    // el NOMBRE DE LA MANIOBRA sobre la primera tecla de cada compas: es lo que convierte tres
    // flechas en volar un BREAK TURN (regla 2 del plan), y se perderia si la cinta fuera solo teclas.
    if (toks[i].primero && d < 2.5) {
      ctx.textAlign = 'center';
      ctx.font = '6px monospace';
      ctx.fillStyle = est === 'ahora' ? P.accent : P.dim;
      ctx.globalAlpha = est === 'viene' ? 0.6 : 1;
      ctx.fillText(toks[i].label, cx, CINTA_Y - lado / 2 - 6);
      ctx.globalAlpha = 1;
    }
  }

  // ---- LA BARRA DE TIEMPO, debajo de la tecla del centro. Naranja mientras haya aire y roja
  // cuando queda poco: es presion, no un dato — por eso no lleva numeros.
  const fr = Q.fase === 'prueba' ? Math.max(0, 1 - Q.beatT / Q.beatMax) : 0;
  const bw = C.BARRA_W, bx = W / 2 - bw / 2, by = CINTA_Y + C.TECLA / 2 + 8;
  px(bx - 1, by - 1, bw + 2, 5, '#0d1418');
  px(bx, by, bw, 3, '#22303a');
  if (fr > 0) px(bx, by, bw * fr, 3, fr < 0.3 ? P.warn : P.accent);
}

/** `w` = snapshot: { Q, cine, t }.
 *  `Q` es la foto del sistema (systems/pulso.js) y `cine` la del DIRECTOR (systems/cine.js): el
 *  premio ya no tiene reloj propio, lo lleva la timeline. Los dos llegan por parametro y no por
 *  import (convencion 4): el que dibuja no toca el estado, y menos el de otro sistema. */
export function drawPulso(w) {
  const Q = w.Q; if (!Q) return;
  const t = w.t;
  // EL EXOCET ERRADO tambien dibuja su mundo: el misil saliendo para otro lado (16/10)
  const cineErrado = Q.fase === 'perdido' && Q.errado ? w.cine : null;
  // LA CINEMATICA DE LA PERDIDA es cinematica igual que el premio: sin velo, sin cinta y sin nada
  // que leer. Se trata aparte porque NO tiene premio que mostrar (`drawCinePremio` lee `Q.premio`,
  // que en una derrota es null), asi que comparte la salida temprana y nada mas.
  const cineFallo = Q.fase === 'perdido';

  // VIÑETA: el tunel de vision del que esta concentrado. Ademas apaga los bordes para que la
  // secuencia y el buque sean lo unico que compite por la mirada.
  // EN EL PREMIO SE ABRE: la concentracion se suelta junto con el tiempo (ver timeScale) — el
  // tunel era el esfuerzo, y el esfuerzo ya paso.
  const vg = Q.exocet && EXO_INTRO.PANTALLA && Q.fase !== 'perdido' ? 0.2 : 0.72;   // (con la pantalla del Exocet no hace falta el tunel: lo que se lee tiene su propia luz)
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${vg.toFixed(3)})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // EL FLAK, CONGELADO. Cada fallo lo trae un grado mas cerca — y en tiempo casi detenido el
  // peligro no se mueve: se QUEDA ahi colgado. Estar quieto en el medio del fuego es la imagen del
  // modo. No mata (nada colisiona en la prueba): es la cuenta del fallo hecha visible.
  //
  // Va ANTES de la cabina a proposito: los estallidos estan AFUERA del vidrio, asi que el canopy
  // los tapa. Dibujados encima parecian mugre en la pantalla.
  if (Q.flak > 0) {
    for (let i = 0; i < Q.flak * 7; i++) {
      const a = i * 2.399;                                     // reparto sin azar: mismo cuadro siempre
      const r = 120 - Q.flak * 22 + (i % 3) * 11;
      const fx = W / 2 + Math.cos(a) * r * 1.6, fy = 54 + Math.sin(a) * r * 0.34;
      ctx.globalAlpha = 0.3 + (i % 3) * 0.08;
      px(fx - 4, fy - 3, 9, 7, '#4a4038');
      px(fx - 2, fy - 5, 5, 11, '#4a4038');
      px(fx - 1, fy - 1, 3, 3, '#c8a06a');
      ctx.globalAlpha = 1;
    }
  }

  // EL PREMIO, lo que pasa AFUERA: la ristra, el estallido, el buque ardiendo. Antes de la cabina
  // por la misma razon que el flak — el canopy tiene que poder taparlo.
  // LA CAJA DE LA CABINA, calculada ANTES de dibujar nada: la necesita la ristra (sale de abajo
  // del morro) y despues la usa el propio dibujo de la cabina. Es la misma cuenta, pedida una vez.
  const cabW = cabinaW(cineErrado, t);
  const caja = momRender.cajaCabina(cabW);
  cajaUlt = { top: +caja.top.toFixed(1), h: +caja.h.toFixed(1), ancho: +caja.dw.toFixed(1), vidrio: +caja.vidrio.toFixed(1), off: +cabW.yOff.toFixed(1) };
  if (cineErrado) drawCineMundo(Q, cineErrado, t, caja);

  // LA CABINA. Se reusa tal cual la del climax 2D (con su `yOff`, igual que el ARENA): es el mismo
  // avion y el mismo vidrio — no hay una cabina distinta por modo.
  // …y en el premio la BAJA EL DIRECTOR (verbo `cam`): se abre cielo para el buque justo cuando la
  // autopista ya no esta y no hay nada mas que leer. Es la misma cabina corrida, no otra cabina, y
  // el offset viene ya interpolado en el snapshot — el render no mantiene una rampa propia.
  //
  // EN TERCERA (`cam: 'chase'`) NO SE DIBUJA NI LA CABINA NI LA SAL: las dos son dispositivos de
  // primera persona. La sal esta entre el ojo y el mundo, y desde afuera del avion no hay vidrio
  // donde pegarse. Ahi el avion lo dibuja el orquestador, con el sprite de siempre.
  // LA CONFIGURACION DEL EXOCET va en LA CABINA DE LA V (23/11, el autor: "la cabina de fondo que sea la cabina de
  // la primera persona V"): la horneada de render/cabina.js, clavada a la pantalla, en vez de la del climax 2D.
  const exoConfig = Q.exocet && (Q.fase === 'prueba' || Q.fase === 'rojo');
  // (7/12, EXO_INTRO.CABINA: el autor pidio el avion volando de fondo, como en la pausa — la cabina de la V queda a mano)
  if (exoConfig) { if (EXO_INTRO.CABINA) drawCabina(null, []); }   // (sin cabina: el avion lo dibuja el orquestador)
  // DEPRECADO (17/12, el autor: "lo demas de EL PULSO ya no se usa"): la prueba SIN Exocet, con la cabina 2D vieja
  // (legacy/momentum_render.js drawCockpit, cockpitv3.png). Ya no la pide ninguna mision (data/cuarentena.js: el suplente es LA
  // SUELTA; la unica que declara EL PULSO es la r5 del Exocet); queda para las sondas (pulsoProbe, PRUEBAS)
  else if (!cineErrado || cineErrado.cam.modo !== 'chase') {
    if (typeof window !== 'undefined') window.__cabW = cabW;   // QUITAR con __cabdbg
    const cab = momRender.drawCockpit(cabW);
    drawSal(cab.top, cab.vidrio);
    // …Y EL AGUA CORRIENDO, encima de la sal. Las dos estan del lado de adentro del vidrio y la
    // diferencia entre una y otra es toda la idea: la sal esta seca y quieta —una marca vieja del
    // avion— y el agua CORRE, porque es el mar de ahora. Sale de `plane.y`: a ras es un manto y
    // arriba del techo no queda ninguna, asi que la trepada la seca sola.
    //
    // ES EL AGUA QUE SE VE. El rocio de la cama de vuelo (`estelaVuelo`) SALE del agua a la altura
    // del morro, o sea abajo del cuadro: en el pasillo se ve porque no hay cabina, pero en primera
    // persona lo tapa entero el tablero. Volar rasante DESDE ADENTRO es esto — el mar en el vidrio.
    drawAguaVidrio(cab.top, cab.vidrio, plane.y, t);
  }

  // EL LATIDO, VISTO. El mismo golpe que se escucha oscurece los bordes un instante: es lo que
  // hace que la viñeta deje de ser un filtro y pase a ser el tunel de vision de alguien que tiene
  // el corazon en la garganta. Solo aparece cuando el corazon ya esta acelerado — si latiera
  // siempre igual, no diria nada.
  if (Q.hbT > 0.25) {
    const golpe = Math.max(0, 1 - Q.hb / 0.2);
    if (golpe > 0) {
      const hg = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.8);
      hg.addColorStop(0, 'rgba(0,0,0,0)');
      hg.addColorStop(1, `rgba(12,4,4,${(golpe * 0.22 * Q.hbT).toFixed(3)})`);
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    }
  }

  if (cineFallo) return;   // …y en la perdida, menos todavia: el buque entero es todo el mensaje

  // LA PANTALLA DEL EXOCET (23/12): todo en un tubo, con su propia entrada (render/exo_pantalla.js)
  if (exoConfig && EXO_INTRO.PANTALLA) { drawExoPantalla(Q, w.exo || [], w.toks || [], Q.intro > 0 ? Q.introT : Infinity, EXO_INTRO, EXO_INTRO.PANTALLA); ctx.textAlign = 'center'; return; }

  // EL VELO (pedido del 14/9/2026): el MISMO de la pausa de dialogo en vuelo (game.js, `dlgPausa`).
  // Va aca —despues del mundo y de la cabina, antes de todo lo que hay que leer— porque la prueba
  // no pasa en el mundo: pasa en la cabeza del que esta apuntando. Con el velo puesto, el buque y
  // la cabina quedan de fondo y lo unico que compite por la mirada es la tecla.
  //
  // Y no es un velo nuevo: es EL velo que el juego ya usa para decir "esto hay que leerlo". El
  // jugador no tiene que aprender una convencion mas.
  // (en el Exocet, mas liviano: la cabina de fondo se tiene que ver — es donde estas cargando el misil)
  // (7/12, LA ENTRADA del Exocet: el velo baja de a poco, como el de la pausa — EXO_INTRO)
  const I = EXO_INTRO, iT = Q.intro > 0 ? Q.introT : Infinity, suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  ctx.globalAlpha = exoConfig ? suave(iT / I.FADE) : 1;
  ctx.fillStyle = exoConfig && EXO_INTRO.CABINA ? EXO_PANT.VELO : PULSO_CINTA.VELO;   // (sin la cabina, el de la pausa)
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;

  // LA PANTALLA `ELEGI BLANCO` SE BORRO (15/9, PLAN_PULSO_CABINA_VIDEO §0). Mostraba las tres
  // zonas del buque con su secuencia y su paga, y el primer toque elegia. No se saco porque
  // estorbara: se saco porque la pregunta no existe — esos buques fueron dañados donde fueron
  // dañados, y si lo destruis, ese es el tema.
  if (Q.fase === 'prueba' || Q.fase === 'rojo') {
    // LA PANTALLA SE LLENA DE A POCO (7/12): el visor se prende de arriba hacia abajo, despues la cruceta, y la cinta
    // entra desde la derecha. Recortes y corrimientos, no alfa: los dibujos de abajo ponen su propio globalAlpha
    const ll = u => suave((iT - I.FADE - u * I.LLENA) / (I.LLENA * 0.45));
    const conRecorte = (k, x, y, w0, h0, fn) => { if (k <= 0) return; if (k >= 1) { fn(); return; }
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w0, h0 * k); ctx.clip(); ctx.beginPath(); fn(); ctx.restore(); ctx.beginPath(); };
    if (exoConfig) {
      conRecorte(ll(0), 0, 0, W, EXO_PANT.Y + 4 + (w.exo || []).length * EXO_PANT.FILA + 32, () => drawExoPanel(Q, w.exo || [], t));
      conRecorte(ll(0.3), CRUZ.X - 40, 0, 80, CRUZ.Y + CRUZ.L * 2 + 20, () => drawCruceta(Q, w.toks || [], t));
    }
    const kc = exoConfig ? ll(0.55) : 1, baja = exoConfig && !I.CABINA ? I.BAJA : 0;
    if (kc > 0) {
      const mueve = kc < 1 || baja;
      if (mueve) { ctx.save(); ctx.translate((1 - kc) * W * 0.6, baja); }
      conUI(() => drawCinta(Q, w.toks || [], t));
      if (mueve) ctx.restore();
    }
    // PREPARADOS, LISTOS, YA: abajo de la cinta, cada palabra entra grande y se asienta
    if (exoConfig && Q.intro > 0) {
      const c0 = I.FADE + I.LLENA, i = Math.floor((iT - c0) / I.CUENTA);
      if (i >= 0 && i < 3) {
        const u = (iT - c0) / I.CUENTA - i, esc = 1 + 0.5 * (1 - suave(u / 0.35));
        ctx.save(); ctx.globalAlpha = i < 2 ? 1 : Math.max(0, 1 - Math.max(0, u - 0.5) / 0.5);
        ctx.translate(W / 2, CINTA_Y + baja + 50); ctx.scale(esc, esc);
        ctx.textAlign = 'center'; ctx.font = 'bold 16px monospace';
        ctx.fillStyle = '#000'; ctx.fillText(T(['exo_prep', 'exo_listos', 'exo_ya'][i]), 1, 1 + 5);
        ctx.fillStyle = i < 2 ? '#ffffff' : EXO_PANT.LUZ; ctx.fillText(T(['exo_prep', 'exo_listos', 'exo_ya'][i]), 0, 5);
        ctx.restore();
      }
    }
  } else {
    // FALLO: se dice QUE paso y que se vuelve — el fallo es drama, no una pantalla de derrota
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px monospace'; ctx.fillStyle = P.warn;
    ctx.fillText(T(Q.motivo || 'pulso_pasaste'), W / 2, H / 2 - 18);
    if (Q.tries < 3 && Math.sin(t * 5) > -0.4) {
      ctx.font = '8px monospace'; ctx.fillStyle = P.ink;
      ctx.fillText(T('pulso_otra'), W / 2, H / 2 - 4);
    }
  }

  // INTENTOS Y PERDON: los dos instrumentos de la economia de fallos de Q2. Con UN_ERROR_PIERDE
  // puesto no existe ninguna de las dos cosas —no hay vueltas que contar ni errores que perdonar—
  // y dejarlos dibujados seria un tablero que miente: tres luces encendidas para algo que ya no
  // pasa. Se apagan con la misma perilla que apaga la regla.
  if (PULSO.UN_ERROR_PIERDE) { ctx.textAlign = 'center'; return; }
  for (let i = 0; i < 3; i++)
    px(10 + i * 7, H - 12, 5, 5, i < 3 - Q.tries ? P.accent : '#2e3c45');
  ctx.textAlign = 'left';
  ctx.font = '6px monospace'; ctx.fillStyle = P.dim;
  ctx.fillText(T('pulso_pasadas'), 10, H - 15);
  // EL PERDON de los primeros niveles: un punto que se gasta con el primer error. Se dibuja solo
  // cuando existe — que no aparezca es la señal de que ya no hay margen para la mano.
  for (let i = 0; i < Q.perdon; i++)
    px(W - 14 - i * 7, H - 12, 5, 5, i < Q.perdon - Q.errs ? P.foam : '#2e3c45');
  ctx.textAlign = 'center';
}

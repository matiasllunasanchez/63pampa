// ################################################################################################################
// ####  APARTADO — NO ESTA EN EL JUEGO: la parte del ARENA (domo, mar de puntos, buque, camara libre)
// ####  Fuera del menu y de todo flujo (data/cuarentena.js). Compila y tiene su fixture solo para que no se pudra.
// ####  NO diseñar, medir, testear ni decidir el juego contra esto: lo jugable es data/cuarentena.js MODOS_JUGABLES.
// ####  EXCEPCION VIVA: LAS ISLAS corren sobre esta escena (rama `enIslas`), y render/world.js usa la geometria del buque.
// ################################################################################################################
// ============================================================================================
// EL MODO ARENA ESTA DEPRECADO DESDE EL 17/12/2026 (el autor: "arena ya no se usa, se usa ISLAS"). El modo 3D vivo es
// LAS ISLAS. Este archivo NO se borra: LAS ISLAS corren sobre esta misma escena (la rama `enIslas` de `frame`), asi que
// lo que se toca aca para el 3D va por esa rama. La parte del ARENA (domo, mar de puntos, buque, la camara del vuelo
// libre) queda como esta: no se le prueban ni se le suman cosas.
// ============================================================================================
// PENDIENTE — EN CUARENTENA DESDE EL 18/8/2026. Ver PLAN_REFACTOR §4b.
//
// Este modulo NO participa del menu ni de ningun flujo de campaña/ciclo: la perilla esta en
// data/cuarentena.js. Sigue compilando y su fixture sigue verde a proposito — es lo unico que
// avisa si se pudre mientras espera. NO se pule ni se refactoriza mas alla de lo mecanico: se
// revisa a fondo despues, y la hipotesis a explorar es entrar como modulo de una mision.
// ============================================================================================
// MUNDO 3D DEL ARENA: el espacio abierto donde se pelea el climax.
//
// Escena PROPIA, distinta de la del momentum clasico (systems/three-world.js). No es capricho:
// aquella esta construida para una camara que mira SIEMPRE a -z y solo se traslada en x — el
// cielo es un plano puesto adelante y el mar se genera en filas de profundidad con la forma del
// frustum. Con una camara libre las dos cosas se rompen (girás y no hay cielo ni mar). Aca el
// mundo se puede mirar desde cualquier lado:
//
//   · CIELO: un DOMO (esfera invertida) con el degrade de la paleta. El sol vive EN el domo.
//   · MAR: un plano grande + la ALFOMBRA DE PUNTOS del juego, ambos centrados en el AVION y
//     re-centrados por frame. La grilla de puntos se ANCLA a la reja del mundo (snap al paso)
//     para que los puntos no "naden" cuando el avion se mueve.
//   · BUQUE: el mismo modelo compartido (systems/ship3d.js) pero a ESCALA REAL.
//
// ESCALA: 1 unidad = 1 METRO. El buque mide SHIP_LEN metros de eslora. Asi las constantes de
// vuelo del juego base (G=22, TH=55 y las velocidades ~60-280) se transfieren SIN conversion —
// en la escena del momentum una unidad son ~2.8 m y heredarlas habria hecho todo 3x mas rapido.
//
// El modulo NO lee estado del juego: frame(w) recibe un snapshot de solo lectura.

import { SHIP_CLASS } from '../data/ships.js';
import { buildShips, shipDeck, resetShipZones } from './ship3d.js';
import { useRenderer, has3D } from '../legacy/three-world.js';
import * as agua3d from './agua3d.js';
import * as duotono3d from './duotono3d.js';
import { DUOTONO3D_FUERZA } from '../data/tuning.js';
import * as bruma3d from './bruma3d.js';
import * as aves3d from './aves3d.js';
import * as tierra3d from './tierra3d.js';
import { forward } from '../core/aero.js';   // la camara de atras: el rumbo con MEDIO cabeceo (AR.CAM_PITCH_K)
import { AR } from '../data/arena.js';   // LOOK_MAX: cuanto inclina la camara el mirar (controles del pasillo)
// LAS ISLAS REALES (prototipo I0, docs/proyecto/ANALISIS_ISLAS_REALES.md): cuando la sonda __malvinas las
// prende, el mundo de la escena deja de ser el ring sobre el mar y pasa a ser el mapa real.
import * as islas3d from './islas/terreno3d.js';
import { DET_AMP_GLSL } from './islas/mundo.js';
import * as mundo from './islas/mundo.js';
import * as islasCam from './islas/camara.js';
import * as avion3d from './islas/avion3d.js';
import * as proy3d from './islas/proyectiles3d.js';
import * as objetivo3d from './islas/objetivo3d.js';
import * as estallido3d from './islas/estallido3d.js';
import * as copos3d from './islas/copos3d.js';
import * as teatro3d from './islas/teatro3d.js';
import * as radar3d from './islas/radar3d.js';
import { proyectiles as islasProyectiles, objetivoDe as islasObjetivo, mira as islasMira, aro as islasAro, tomarEstallidos, avionMuerto, teatroEscena, teatroTodo, cazasEnMapa, chanchaEnMapa, radaresEscena, busquedaEscena, vientoMapa, pistaEscena, pistaSuelo as islasPista } from './islas/islas.js';
import * as pista3d from './islas/pista3d.js';
import * as busqueda3d from './islas/busqueda3d.js';
import * as fauna3d from './islas/fauna3d.js';
import { sueloH as islasSuelo, SUN as ISLAS_SOL } from './islas/mundo.js';

const THREE = window.THREE || null;

// ---- geometria del mundo, en METROS ----
export const SHIP_LEN = 125;               // eslora del buque (un Tipo 42 real)
export const RING_R = 700;                 // radio de la zona de combate
export const SEA_Y = 0;                    // la linea de flotacion es el nivel del mar
const DOME_R = 4000;                       // radio del domo de cielo
const SEA_PLANE = 14000;                   // plano de mar (tapa hasta la niebla)
// CUANTO SE MUEVE EL MAR 3D respecto del 2D (F8.1). Ver el comentario en el bucle de puntos.
const SEA_3D_AMP = 0.6;
const DOT_STEP = 6;                        // paso de la alfombra de puntos
const DOT_SIZE = 2.8;                      // tamaño del punto con el mar de siempre
const DOT_N = 104;                         // puntos por lado (104*6 ≈ 624 m alrededor del avion)
// NIEBLA lejos: el ring mide 700 m de radio, asi que si la niebla mordiera antes se comeria el
// mar del combate entero y todo quedaria del color del horizonte (probado: mar marron).
const FOG_NEAR = 900, FOG_FAR = 5200;

// resolucion de render: la MISMA grilla logica del juego (480x270) y blit 1:1 — pixel art
// coherente con el resto. Supersamplear y bajar con nearest solo ensuciaria los bordes.
export const AW = 480, AH = 270;

const A3 = {
  ready: false, failed: false, on: false, palKey: '',
  scene: null, cam: null, ships: null, ship: null, dome: null, sun: null,
  sea: null, dots: null, dotsGeo: null, cols: null,
  // AGUA CARTOON (P1): se construye PEREZOSA la primera vez que el modo la pide, para no pagar
  // el render target del Water en las partidas que juegan con la alfombra de puntos.
  agua: null, aguaTry: false,
  // BRUMA EN CAPAS (P6): las dos bandas translucidas apoyadas en el agua.
  bruma: null,
  // LA BANDADA (P2/B1): aves ambient, presentacion pura.
  aves: null,
  // LA BAHIA (P4): el terreno 3D, cuando el climax lo pide.
  tierra: null, tierraL: '',
};

function tex(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter;
  return t;
}

function init() {
  if (A3.ready) return true;
  if (A3.failed || !has3D) return false;
  try {
    const sc = new THREE.Scene();
    sc.fog = new THREE.Fog(new THREE.Color('#7d6a4e'), FOG_NEAR, FOG_FAR);
    // camara: 65° de campo, lejos hasta pasar el domo
    const cam = new THREE.PerspectiveCamera(65, AW / AH, 1, DOME_R * 2.2);

    // DOMO: esfera vista desde adentro. `depthWrite:false` + renderOrder bajo = telon de fondo.
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(DOME_R, 24, 16),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.renderOrder = -10; sc.add(dome); A3.dome = dome;

    // SOL: un rect pixelado (como el 2D) plantado en el domo; se orienta a camara por frame
    const sun = new THREE.Mesh(new THREE.PlaneGeometry(420, 300),
      new THREE.MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false }));
    sun.renderOrder = -9;
    sun.position.set(-DOME_R * 0.42, DOME_R * 0.10, -DOME_R * 0.88);
    sc.add(sun); A3.sun = sun;

    // MAR: plano grande y plano (el oleaje lo cuenta la alfombra de puntos, que es el look del
    // juego). Se re-centra en el avion por frame, asi nunca se ve el borde.
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(SEA_PLANE, SEA_PLANE, 1, 1),
      new THREE.MeshBasicMaterial({}));
    // el plano va HUNDIDO bajo el nivel del mar: la alfombra de puntos oscila con seaH y, con el
    // plano justo en y=0, la mitad de los puntos (los de los senos de la ola) quedaban TAPADOS
    // por el plano opaco y el mar se veia liso, sin textura.
    sea.rotation.x = -Math.PI / 2; sea.position.y = SEA_Y - 3.2;
    sea.renderOrder = -5; sc.add(sea); A3.sea = sea;

    // ALFOMBRA DE PUNTOS: grilla cuadrada alrededor del avion (no un frustum), desplazada por
    // seaH. Es lo que hace que el mar se lea como el mar del juego y da referencia de velocidad.
    const n = DOT_N * DOT_N;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    // el color va en CUATRO componentes: three prende USE_COLOR_ALPHA con itemSize 4 y eso da
    // ALPHA POR PUNTO, que es la unica forma de que un punto se APAGUE en vez de fundirse a un
    // color de fondo. Con el mar de siempre el alpha es 1 y no cambia nada; con el agua cartoon
    // es lo que hace que la espuma se desvanezca sin dejar un borde.
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    const dots = new THREE.Points(g, new THREE.PointsMaterial({
      vertexColors: true, size: DOT_SIZE, sizeAttenuation: true, transparent: true, opacity: 0.75,
    }));
    dots.frustumCulled = false; sc.add(dots);
    A3.dots = dots; A3.dotsGeo = g;

    // BRUMA (P6): va despues del mar y antes de las luces; se pinta con el clima en palette().
    A3.bruma = bruma3d.crear(THREE, sc, tex);
    A3.aves = aves3d.crear(THREE, sc, tex);

    // luces: ambiente frio + sol calido + rim (mismo esquema que el momentum)
    sc.add(new THREE.AmbientLight(0xaebccc, 1.6));
    const dl = new THREE.DirectionalLight(0xe8c07a, 1.7); dl.position.set(-320, 380, 260); sc.add(dl);
    const rim = new THREE.DirectionalLight(0xb06a35, 0.6); rim.position.set(120, 140, -600); sc.add(rim);

    // BUQUE a escala real, con la cubierta a su francobordo sobre el agua
    const ships = buildShips(THREE, SHIP_LEN);
    for (const k in ships) {
      ships[k].position.set(0, SEA_Y + shipDeck(SHIP_LEN), 0);
      ships[k].visible = false;
      sc.add(ships[k]);
    }
    // DUOTONO (P3): el buque —lo unico de la escena que no venia del clima— entra a la rampa.
    // Con la perilla apagada el parche existe pero no tiñe nada.
    for (const k in ships) duotono3d.aplicar(THREE, ships[k]);
    A3.ships = ships; A3.ship = ships.t42;

    A3.scene = sc; A3.cam = cam; A3.ready = true;
    return true;
  } catch (e) { console.error('ARENA3D INIT FAIL', e && e.message, e && e.stack); A3.failed = true; return false; }
}

/** (re)pinta domo, sol y mar con la paleta vigente. Solo trabaja si cambio FONDO/AGUA. */
function palette(w) {
  const key = w.cfg.sky + '|' + w.cfg.water;
  if (A3.palKey === key) return;
  A3.palKey = key;
  const S = w.SKY, WA = w.WATER;
  A3.scene.fog.color.set(S.horizon);
  const old = [A3.dome.material.map, A3.sun.material.map];
  // DOMO: la UV de la esfera va v=0 abajo y v=1 arriba, y la imagen se lee con la fila 0 arriba →
  // el horizonte (ecuador) cae en la MITAD del canvas. Mismo degrade que el cielo 2D.
  A3.dome.material.map = tex(4, 512, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, S.skyTop); g.addColorStop(0.30, S.skyTop);
    g.addColorStop(0.42, S.skyMid); g.addColorStop(0.487, S.horizon);
    g.addColorStop(0.50, S.sunGlow); g.addColorStop(0.515, S.horizon);
    g.addColorStop(0.62, WA.base0); g.addColorStop(1, '#0a1014');
    x.fillStyle = g; x.fillRect(0, 0, 4, 512);
  });
  A3.dome.material.needsUpdate = true;
  // SOL pixelado, igual que el 2D: rect duro + glow, nada de circulos suaves
  A3.sun.material.map = tex(64, 64, (x) => {
    x.clearRect(0, 0, 64, 64);
    x.globalAlpha = 0.35; x.fillStyle = S.sunGlow; x.fillRect(2, 13, 61, 37);
    x.globalAlpha = 1; x.fillStyle = S.sun; x.fillRect(11, 20, 42, 24);
  });
  A3.sun.material.needsUpdate = true;
  A3.sea.material.color.set(WA.base1);
  agua3d.palette(A3.agua, WA, S);              // la rampa toon se tiñe con el mismo estilo de clima
  duotono3d.palette(THREE, WA, S);             // y el buque toma la rampa de DOS colores del clima (P3)
  bruma3d.palette(A3.bruma, S);                // la bruma es el aire de ESE dia: el color del horizonte
  if (A3.tierra && w.LAND) tierra3d.palette(A3.tierra, w.LAND);   // la turba de la bahia va con el cielo
  const c = h => { const k2 = new THREE.Color(h); return [k2.r, k2.g, k2.b]; };
  A3.cols = [c(WA.crest), c(WA.mid), c(WA.deep), c(WA.base1), c(WA.spark)];
  for (const t of old) if (t) t.dispose();
}

/** Un frame del arena. `w` trae el estado del avion, la paleta y seaH. false ⇒ no hay 3D. */
export function frame(w) {
  const seguidos = A3.seguidos | 0; A3.on = false; A3.islasPasillo = false; A3.seguidos = 0;
  // LA ESCENA SE COMPARTE con la fase PASADA (SPEC_MODO_PASADA §3): es el mismo mar, el mismo
  // buque y la misma camara puesta donde esta el avion. Lo que cambia entre las dos fases es el
  // reglamento, que vive en los sistemas — este modulo solo recibe un avion y lo dibuja.
  // (LAS ISLAS corren sobre el PASILLO: `w.islas` las deja pasar en 'play', 'relevo' y 'dead')
  if ((w.state !== 'arena' && w.state !== 'pasada' && !w.islas) || !w.arena) return false;
  if (!init()) { window.__a3 = 'init false'; return false; }
  // (28/11, PLAN_OPTIMIZACION P1): EL TAMAÑO DEL CUADRO SE PIDE UNA VEZ. En las vistas del pasillo de las islas se pedia
  // primero el del arena y despues el de la isla: el renderer se redimensionaba DOS veces por cuadro (setSize rehace el
  // bufer de WebGL) y eso era el 30 % del cuadro de las islas. Ahora se pide directo el que se va a usar
  // (22/12, UPGRADE: en LAS ISLAS el cuadro va con el pixel fino del pasillo, `fk` por pixel del juego — render/islas_finas.js)
  const fino = w.islas && w.vistaPasillo && w.fino && w.fino.vaFina() ? w.fino : null, fk = A3.fk = fino ? fino.FINO : 1;
  const r = w.islas && w.vistaPasillo ? useRenderer(islasCam.RENDER_W * fk, islasCam.RENDER_H * fk) : useRenderer(AW, AH);
  if (!r) { window.__a3 = 'no renderer'; return false; }
  window.__a3 = 'ok';
  palette(w);
  // LAS TRES CAPAS, DESDE OPCIONES (P3/P6/P2). Se leen por cuadro y no al construir: la fila del
  // menu se alterna EN VUELO, que es la unica forma honesta de comparar dos looks.
  duotono3d.setFuerza(w.cfg.duo3d === 'on' ? DUOTONO3D_FUERZA : 0);

  const A = w.arena, px = A.pos.x, py = A.pos.y, pz = A.pos.z;

  // LAS ISLAS: el terreno real hace de cielo, mar y tierra a la vez (es una sola pasada que pinta
  // todo el fondo), asi que el domo, el sol, el mar, la alfombra, la bruma y la bahia se apagan.
  // La camara ve mas lejos: la niebla del terreno cierra a 14 km.
  const enIslas = !!w.islas && !!islas3d.crear(A3.scene);
  islas3d.ver(enIslas);
  const far = enIslas ? 16000 : DOME_R * 2.2;
  if (A3.cam.far !== far) { A3.cam.far = far; A3.cam.updateProjectionMatrix(); }
  A3.dome.visible = A3.sun.visible = !enIslas;
  if (enIslas) {
    for (const k in A3.ships) A3.ships[k].visible = false;
    A3.sea.visible = false; A3.dots.visible = false;
    if (A3.agua) agua3d.ver(A3.agua, false);
    bruma3d.frame(A3.bruma, px, py, pz, false);
    aves3d.frame(A3.aves, w.t || 0, px, py, pz, false);
    if (A3.tierra) A3.tierra.visible = false;
    // LAS TRES VISTAS de Dusk Patrol (systems/islas/camara.js) y EL AVION EN 3D, que se ve desde arriba y
    // desde atras (en la cabina, no: estas adentro)
    const dtI = Math.max(0, Math.min(0.05, w.t - (A3.lastTI || w.t))); A3.lastTI = w.t;
    A.envergadura = avion3d.envergadura();
    // LA VISTA DE ATRAS Y LA CABINA son la camara del pasillo (camara.js `framePasillo`): el lienzo con
    // margen, y game.js lo pega en el mismo lugar que el mar 3D del pasillo, adentro del giro del mundo
    const pas = !!w.vistaPasillo;
    A3.islasPasillo = pas;
    const rr = pas ? useRenderer(islasCam.RENDER_W * fk, islasCam.RENDER_H * fk) : r;
    const res = pas ? { x: islasCam.RENDER_W, y: islasCam.RENDER_H } : { x: AW, y: AH };
    if (pas) islasCam.framePasillo(A3.cam, w.pasCam, w.pz, w.marco);
    else islasCam.frame(A3.cam, A, dtI, islasSuelo);
    avion3d.crear(A3.scene, ISLAS_SOL);
    // (en la vista pasillo vuela el SPRITE del pasillo: la malla queda para la vista de arriba)
    avion3d.frame(A, !pas && islasCam.pesoCabina() < 0.5 && !avionMuerto(), res, w.avion, w.cargas, A3.cam);
    // (la MIRA solo desde arriba: en las vistas del pasillo esta la del pasillo)
    const arriba = !pas && islasCam.vista() === islasCam.ARRIBA;
    proy3d.crear(A3.scene); const zh = islasCam.ZOOMS[islasCam.nivelZoom()];
    const tiros3 = islasProyectiles();
    proy3d.frame(tiros3, true, arriba ? islasMira(zh * 0.42) : null, zh / islasCam.ZOOMS[1], dtI, rr.domElement.height / 2, islasAro());
    // LAS EXPLOSIONES EN 3D: en todas las camaras
    estallido3d.crear(A3.scene); estallido3d.frame(tomarEstallidos(), dtI, (x, z) => Math.max(islasSuelo(x, z), 0));
    objetivo3d.frame(A3.scene, islasObjetivo());
    // LA BUSQUEDA EN EL MAR (libro r6): la mancha, los indicios, las balsas y el humo
    busqueda3d.frame(A3.scene, busquedaEscena(), performance.now() / 1000, vientoMapa());
    // LA PISTA DE LA BAM MALVINAS (el sobrevuelo: ahi se aterriza para la tienda)
    pista3d.frame(A3.scene, pistaEscena());
    // EL TEATRO (systems/islas/teatro3d.js): bases, buques, PAC; y los Harriers del duelo, solo desde arriba
    teatro3d.frame(A3.scene, teatroEscena(), cazasEnMapa(), A3.cam, arriba ? chanchaEnMapa() : null);
    // LOS COPOS NEGROS del fuego de los buques (22/12, systems/islas/copos3d.js). No tapan los misiles, los buques ni la mira
    copos3d.crear(A3.scene); copos3d.frame(A3.cam, res, A, tiros3, teatroEscena(), islasAro());
    // LA FAUNA (4/12, systems/islas/fauna3d.js): ovejas, pinguinos, lobos, elefantes marinos, orcas y albatros, de adorno
    fauna3d.frame(A3.scene, px, pz, dtI, w.t || 0, w.cfg.fauna, A3.cam);
    // (la red desde arriba; en las vistas del pasillo la dibuja el pasillo en 2D: su mar va encima del 3D)
    radar3d.frame(A3.scene, arriba ? radaresEscena() : null, A3.cam, dtI, (x, z) => islasSuelo(x, z));
    // LOS ESPEJOS DE LA CABINA (21/11, el autor: "en isla deberia" reflejar de verdad): en las islas hay escena 3D,
    // asi que el espejo es una CAMARA QUE MIRA PARA ATRAS — terreno, buques, los Harriers que te persiguen y sus
    // misiles—. Un render chico a una textura, leido a un lienzo 2D que render/cabina.js recorta con la forma de
    // cada vidrio. Solo en cabina (de afuera no hay espejos).
    A3.espejoOk = false;
    if (w.fino) { w.fino.ver(false); avion3d.pintura(null); pista3d.luz(null); }
    if (pas && islasCam.vista() === islasCam.CABINA) espejoAtras(rr, w, A);
    islas3d.frame(A3.cam, w, A, res);
    if (fino) { islas3d.agranda(fk); fino.crear(A3.scene, islas3d.uniforms(), DET_AMP_GLSL, islasCam.RENDER_W, islasCam.RENDER_H); fino.frame(rr, dtI * (w.vel || 0), { avion: A.pos, ras: Math.max(0, 1 - (py - Math.max(islasSuelo(px, pz), 0)) / 14), viento: Math.hypot(...vientoMapa()), pista: islasPista(), cosas: teatroEscena(), mundo }); islas3d.ver(false); fino.ver(true); avion3d.pintura(fino.uniforms()); pista3d.luz(fino.luzPista()); }
    A3.scene.matrixWorldAutoUpdate = false; ubicaVisibles(A3.scene, false); rr.render(A3.scene, A3.cam); A3.scene.matrixWorldAutoUpdate = true;
    A3.on = true; A3.seguidos = avion3d.enCamino() ? 0 : seguidos + 1;
    return true;
  }
  A3.sea.visible = true;
  avion3d.ver(false);
  proy3d.frame([], false);
  estallido3d.apagar(); copos3d.apagar();
  teatro3d.apagar(teatroTodo());
  fauna3d.apagar();
  radar3d.apagar();
  if (A3.cam.fov !== CAM_FOV) { A3.cam.fov = CAM_FOV; A3.cam.updateProjectionMatrix(); }

  // buque de la mision (los otros, invisibles)
  const cls = SHIP_CLASS[w.objectiveShip] || 't42';
  for (const k in A3.ships) A3.ships[k].visible = k === cls;
  A3.ship = A3.ships[cls];

  // El mar se re-centra bajo el avion (nunca se ve su borde). El DOMO va centrado en el AVION,
  // altura incluida: si se quedara en y=0 mientras volas alto, su ecuador caeria por debajo del
  // horizonte real del mar (a 620 m son 9°) y aparecia una banda de "suelo" del domo sobre el
  // agua — se veia como un manchon marron cruzando la pantalla. El sol acompaña al domo.
  A3.sea.position.x = px; A3.sea.position.z = pz;
  bruma3d.frame(A3.bruma, px, py, pz, w.cfg.bruma3d === 'on');
  aves3d.frame(A3.aves, w.t || 0, px, py, pz, w.cfg.aves3d === 'on');
  // LA BAHIA (P4) se construye PEREZOSA la primera vez, porque necesita la turba del clima (LAND)
  // y eso recien existe con el snapshot en la mano. Un solo intento, como el agua.
  if (!A3.tierra && w.LAND) {
    A3.tierra = tierra3d.crear(THREE, A3.scene, tex, w.LAND);
    if (A3.tierra) duotono3d.aplicar(THREE, A3.tierra);
  }
  tierra3d.frame(A3.tierra);
  // AGUA CARTOON (P1): con el modo en 'cartoon' el plano liso cede el fondo al shader Water
  // posterizado y la alfombra de puntos queda ENCIMA como capa de cercania (referencia de
  // velocidad al volar a ras). Un solo intento de construccion: si el addon no esta, se sigue
  // con el mar de siempre y no se vuelve a probar.
  if (agua3d.esCartoon() && !A3.agua && !A3.aguaTry) {
    A3.aguaTry = true;
    A3.agua = agua3d.crear(THREE, SEA_PLANE);
    if (A3.agua) { A3.agua.position.y = SEA_Y - 0.35; agua3d.agregar(A3.scene, A3.agua); }
  }
  if (A3.agua) {
    const on = agua3d.esCartoon();
    agua3d.ver(A3.agua, on);
    A3.sea.visible = !on;                      // los dos fondos no conviven: uno tapa al otro
    if (on) {
      agua3d.frame(A3.agua, w.t, px, pz, SEA_Y - 0.35);
      // LA ESTELA DEL BUQUE la dibuja el agua, no la alfombra: es una mancha continua de agua
      // batida y con puntos sueltos se ve como puntos sueltos. El buque del arena esta en el
      // origen con la proa al +x; si algun dia navega, esto pasa a leer su transform.
      agua3d.buque(A3.agua, !!w.objectiveShip, 0, 0, 1, 0, SHIP_LEN, shipBeamM());
    }
  }
  // CON EL AGUA CARTOON LA ALFOMBRA NO CORRE. El shader cuenta el cuerpo del mar, las crestas
  // rompiendo y la estela: los puntos ya no tienen oficio, y a esta resolucion lo unico que
  // agregaban eran cuadrados blancos sueltos. Ni se recorre (son 10.816 puntos por cuadro).
  const cartoon = !!(A3.agua && A3.agua.visible);
  A3.dots.visible = !cartoon;
  A3.dome.position.set(px, py, pz);
  A3.sun.position.set(px - DOME_R * 0.42, py + DOME_R * 0.10, pz - DOME_R * 0.88);

  // ALFOMBRA DE PUNTOS anclada a la reja del mundo (snap al paso): si la grilla se centrara en
  // el avion sin snap, los puntos se deslizarian con vos y el mar se veria "pegado" al avion.
  if (!cartoon) {
    const p = A3.dotsGeo.attributes.position, c = A3.dotsGeo.attributes.color;
    const [CR, MI, DE, BA, SP] = A3.cols;
    const half = (DOT_N - 1) / 2 * DOT_STEP;
    const ox = Math.round(px / DOT_STEP) * DOT_STEP - half;
    const oz = Math.round(pz / DOT_STEP) * DOT_STEP - half;
    let i = 0;
    for (let iz = 0; iz < DOT_N; iz++) {
      const wz = oz + iz * DOT_STEP;
      for (let ix = 0; ix < DOT_N; ix++, i++) {
        const wx = ox + ix * DOT_STEP;
        const h = w.seaH(wx, wz);
        // AMPLITUD REDUCIDA (SPEC_AGUA_OLAS F8.1). Es la MISMA agua que el 2D —la de core/sea.js,
        // no una copia— pero aca se la mira casi desde arriba y a escala de metros: con la
        // amplitud entera el horizonte hervia y mareaba. El COLOR sigue leyendo la altura REAL
        // (`h`), asi que el mar se ve igual de vivo; lo que se baja es cuanto se mueve.
        p.setXYZ(i, wx, SEA_Y + h * SEA_3D_AMP, wz);
        // color por altura de ola, con fade a la base con la distancia (receta del mar 2D)
        let hn = (h + 1.4) / 4.8; hn = hn < 0 ? 0 : hn > 1 ? 1 : hn;
        if (Math.sin(wz * 0.06 - w.t * 2.6 + wx * 0.045) > 0.6) hn = Math.min(1, hn + 0.24);
        let src = hn > 0.72 ? CR : hn > 0.42 ? MI : DE;
        if (hn > 0.78 && Math.sin(wx * 12.9 + wz * 7.3 + w.t * 6) > 0.7) src = SP;
        // ESPUMA DE PROA Y LINEA DE FLOTACION (F8.2). El buque estaba posado sobre el agua como
        // una calcomania: nada decia que estuviera METIDO en ella. Ahora los puntos del mar que
        // le tocan el casco se pintan de espuma, y detras de la popa se abre una V corta.
        //
        // NO HAY GEOMETRIA NUEVA NI PARTICULAS: son los MISMOS puntos de la alfombra, pintados de
        // otro color. Es lo que pide el spec (§F8.2) y ademas es lo unico que no cuesta nada — la
        // alfombra ya se recorre entera todos los cuadros.
        if (w.objectiveShip) {
          const dx = Math.abs(wx) - SHIP_LEN / 2, dz = Math.abs(wz) - shipBeamM();
          const dCasco = Math.hypot(Math.max(0, dx), Math.max(0, dz));
          const estela = wx < -SHIP_LEN / 2
            && Math.abs(Math.abs(wz) - (-SHIP_LEN / 2 - wx) * 0.22 - shipBeamM()) < 5
            && wx > -SHIP_LEN / 2 - 90;
          if (dCasco < 7 || estela) {
            // late con el tiempo para que no sea un contorno pintado: es agua batida
            if (Math.sin(wx * 0.7 + wz * 0.9 + w.t * 3.4) > (dCasco < 7 ? -0.7 : 0.1)) src = SP;
          }
        }
        const d = Math.hypot(wx - px, wz - pz);
        const f = Math.min(1, d / (half * 0.95));
        c.setXYZW(i, src[0] + (BA[0] - src[0]) * f, src[1] + (BA[1] - src[1]) * f, src[2] + (BA[2] - src[2]) * f, 1);
      }
    }
    p.needsUpdate = true; c.needsUpdate = true;
  }

  camara(w, A, px, py, pz);
  A3.sun.quaternion.copy(A3.cam.quaternion);   // billboard: el sol siempre de frente

  r.render(A3.scene, A3.cam);
  A3.on = true;
  return true;
}

/** LA CAMARA del avion (1a persona clavada al morro, 3a con resorte). La comparten el arena de
 *  siempre y las islas. */
function camara(w, A, px, py, pz) {
  // CAMARA. En 1a persona va CLAVADA al morro (es tu cabeza: la rigidez ahi es natural) y rola
  // entera con el avion. En 3a va detras y arriba CON RESORTE: perseguir la posicion objetivo
  // con retardo es lo que absorbe cada sacudon del avion — la camara rigida era la mitad de lo
  // "tosco" del vuelo. El alabeo en 3a va atenuado (rolar el horizonte entero a esta resolucion
  // lo vuelve ilegible).
  const f = A.fwd;
  const dt3 = Math.max(0, Math.min(0.05, w.t - (A3.lastT || w.t))); A3.lastT = w.t;
  if (w.view === 3) {
    // LA CAMARA DE ATRAS acompaña solo parte del cabeceo (AR.CAM_PITCH_K): el avion se inclina MAS
    // que la vista, asi que trepando se le ve la panza y la mira se mueve menos que la nariz
    const f = forward(A.yaw, A.pitch * AR.CAM_PITCH_K);
    const tx = px - f.x * 26, ty = py - f.y * 26 + 9, tz = pz - f.z * 26;
    const lx = px + f.x * 60, ly = py + f.y * 60 + 1.5, lz = pz + f.z * 60;
    if (!A3.cs) A3.cs = { x: tx, y: ty, z: tz, lx, ly, lz };
    const cs = A3.cs, k1 = Math.min(1, dt3 * 6), k2 = Math.min(1, dt3 * 9);
    cs.x += (tx - cs.x) * k1; cs.y += (ty - cs.y) * k1; cs.z += (tz - cs.z) * k1;
    cs.lx += (lx - cs.lx) * k2; cs.ly += (ly - cs.ly) * k2; cs.lz += (lz - cs.lz) * k2;
    A3.cam.position.set(cs.x, cs.y, cs.z);
    A3.cam.lookAt(cs.lx, cs.ly, cs.lz);
    // roll PLENO: con el modelo E2 el alabeo ES el viraje, y atenuarlo (el 0.35 anterior)
    // escondia la informacion que ahora gobierna el avion. El pasillo ya rola el horizonte
    // entero por default (HORIZONTE: TOTAL); esto es lo mismo dicho en 3D.
    A3.cam.rotateZ(-A.roll);
    mirarCam(A);
  } else {
    A3.cs = null;                                // al volver a 3a, el resorte arranca fresco
    A3.cam.position.set(px + f.x * 2, py + f.y * 2, pz + f.z * 2);
    A3.cam.lookAt(px + f.x * 80, py + f.y * 80, pz + f.z * 80);
    A3.cam.rotateZ(-A.roll);
    mirarCam(A);
  }
}

/** MIRAR ARRIBA / ABAJO (los controles del pasillo en 3D, core/aero.js `mirar`): la camara se
 *  inclina sobre su propio eje, despues del alabeo — mirar es mover la cabeza, no el avion. */
function mirarCam(A) {
  if (A.look) A3.cam.rotateX(-A.look * AR.LOOK_MAX);
}

// ---------- interfaz para el juego ----------
export function available() { return has3D && !A3.failed; }
export function isOn() { return A3.on; }
/** ¿LAS ISLAS YA SE VEN ENTERAS? (25/12): tres cuadros seguidos dibujados y ninguna malla en camino. El velo de entrada (game.js `velo`) espera esto. */
export const asentado = () => !available() || A3.seguidos >= 3;
const ESPEJO_W = 64, ESPEJO_H = 128;   // el cuadro de atras: los dos espejos (altos, 1:4) se reparten su mitad izquierda y derecha
function espejoAtras(rr, w, A) {
  if (!A3.espejoRT) {
    A3.espejoRT = new THREE.WebGLRenderTarget(ESPEJO_W, ESPEJO_H);
    if ('colorSpace' in A3.espejoRT.texture && THREE.SRGBColorSpace) A3.espejoRT.texture.colorSpace = THREE.SRGBColorSpace;
    A3.espejoCam = new THREE.PerspectiveCamera(40, ESPEJO_W / ESPEJO_H, 0.5, 16000);
    A3.espejoPx = new Uint8Array(ESPEJO_W * ESPEJO_H * 4);
    A3.espejoCv = document.createElement('canvas'); A3.espejoCv.width = ESPEJO_W; A3.espejoCv.height = ESPEJO_H;
    A3.espejoCx = A3.espejoCv.getContext('2d'); A3.espejoImg = A3.espejoCx.createImageData(ESPEJO_W, ESPEJO_H);
  }
  // desde el ojo, mirando para atras (el rumbo al reves, horizontal: un espejo no cabecea con el morro)
  const c = A3.espejoCam, o = new THREE.Vector3().setFromMatrixPosition(A3.cam.matrixWorld);
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(A3.cam.quaternion); f.y = 0;
  if (f.lengthSq() < 1e-6) f.set(0, 0, -1);
  f.normalize();
  c.position.copy(o); c.up.set(0, 1, 0); c.lookAt(o.x - f.x, o.y + 0.02, o.z - f.z);
  c.far = A3.cam.far; c.updateProjectionMatrix(); c.updateMatrixWorld();
  islas3d.frame(c, w, A, { x: ESPEJO_W, y: ESPEJO_H });
  rr.setRenderTarget(A3.espejoRT);
  rr.render(A3.scene, c);
  rr.setRenderTarget(null);
  rr.readRenderTargetPixels(A3.espejoRT, 0, 0, ESPEJO_W, ESPEJO_H, A3.espejoPx);
  // (los pixeles vienen de abajo para arriba; y un espejo da vuelta izquierda y derecha)
  const P = A3.espejoPx, D = A3.espejoImg.data;
  for (let y = 0; y < ESPEJO_H; y++) {
    const fy = (ESPEJO_H - 1 - y) * ESPEJO_W;
    for (let x = 0; x < ESPEJO_W; x++) {
      const s = (y * ESPEJO_W + (ESPEJO_W - 1 - x)) * 4, d = (fy + x) * 4;
      D[d] = P[s]; D[d + 1] = P[s + 1]; D[d + 2] = P[s + 2]; D[d + 3] = 255;
    }
  }
  A3.espejoCx.putImageData(A3.espejoImg, 0, 0);
  A3.espejoOk = true;
}
/** EL CUADRO DE ATRAS para los espejos de la cabina (islas), o null fuera de ellas. */
// (23/12, OPTIMIZACION punto 8) DONDE ESTA CADA COSA, solo de lo que se dibuja: three rehace en cada cuadro la matriz de TODA la escena, tambien de lo
// oculto por lejos (bases, buques y bichos de todo el mapa). Es su misma cuenta (Object3D.updateMatrixWorld), sin entrar en lo invisible: al volver a
// verse se rehace en ese mismo cuadro
function ubicaVisibles(o, fuerza) {
  if (!o.visible) return;
  if (o.matrixAutoUpdate) o.updateMatrix();
  if (o.matrixWorldNeedsUpdate || fuerza) {
    if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
    o.matrixWorldNeedsUpdate = false; fuerza = true;
  }
  const h = o.children; for (let i = 0; i < h.length; i++) ubicaVisibles(h[i], fuerza);
}
export function espejo() { return A3.on && A3.espejoOk ? A3.espejoCv : null; }

export function view() { return A3.islasPasillo && A3.on ? useRenderer(islasCam.RENDER_W * A3.fk, islasCam.RENDER_H * A3.fk).domElement : useRenderer(AW, AH).domElement; }
/** Donde se pega el cuadro en la grilla del juego: en la vista pasillo de las islas, el lienzo con margen en
 *  el mismo lugar que el mar 3D del pasillo; si no, la pantalla. */
export function blit() { return A3.islasPasillo && A3.on ? { x: islasCam.RENDER_X, y: islasCam.RENDER_Y, w: islasCam.RENDER_W, h: islasCam.RENDER_H, pasillo: true } : { x: 0, y: 0, w: AW, h: AH, pasillo: false }; }
export function resetZones() { resetShipZones(A3.ships); }

const _v = has3D ? new THREE.Vector3() : null;
/** mundo → pixel de la grilla del juego (480x270). `vis` = delante de la camara. */
export function project(x, y, z) {
  if (!A3.ready) return { x: 0, y: 0, vis: false };
  _v.set(x, y, z).project(A3.cam);
  return { x: (_v.x + 1) / 2 * AW, y: (1 - _v.y) / 2 * AH, vis: _v.z < 1 };
}

// ESCALA APARENTE — la usa el PASILLO para calzar el handoff (R3). Vive ACA y no en el render
// porque el numero sale del CAMPO DE LA CAMARA (CAM_FOV) y de la grilla (AH): dos copias de esta
// cuenta se desincronizan sola la primera vez que alguien toque el campo. A 700 m un buque de 125 m
// visto DE PROA mide ~7 px de manga: chico de verdad, y esa es la distancia que el pasillo tiene
// que estar mostrando en el ultimo cuadro si el corte no va a doler.
export const CAM_FOV = 65;
export const pxPerM = d => (AH / 2) / Math.tan(CAM_FOV * Math.PI / 360) / Math.max(1, d);
/** Media manga y altura del casco, en METROS — la silueta que el pasillo tiene que imitar de proa.
 *  Sale de la misma caja gruesa que usa hitsShip(): una sola definicion de "que tan gordo es". */
export const shipBeamM = () => SHIP_LEN * 0.09;
export const shipTopM = () => shipDeck(SHIP_LEN) + SHIP_LEN * 0.16;

const _c = has3D ? new THREE.Vector3() : null;
/** Rect en pantalla de una zona critica (proyectando las 8 esquinas de su caja). null si la
 *  zona no existe o quedo entera detras de la camara. */
export function zoneRect3D(id) {
  if (!A3.ready || !A3.ship) return null;
  const m = A3.ship.children.find(c2 => c2.userData.zone === id);
  if (!m) return null;
  const g = m.geometry.parameters;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, vis = false;
  for (let i = 0; i < 8; i++) {
    _c.set((i & 1 ? 0.5 : -0.5) * g.width, (i & 2 ? 0.5 : -0.5) * g.height, (i & 4 ? 0.5 : -0.5) * g.depth);
    m.localToWorld(_c); _c.project(A3.cam);
    if (_c.z < 1) vis = true;
    const sx = (_c.x + 1) / 2 * AW, sy = (1 - _c.y) / 2 * AH;
    if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
    if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
  }
  return vis ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

/** Rect en pantalla del CASCO ENTERO (la caja gruesa de hitsShip). Es la silueta que el jugador
 *  ve del buque, y la sonda con la que R3 compara los dos lados del corte. */
export function shipRect3D() {
  if (!A3.ready) return null;
  const L = SHIP_LEN, hw = shipBeamM(), top = shipTopM();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, vis = false;
  for (let i = 0; i < 8; i++) {
    _c.set((i & 1 ? 0.5 : -0.5) * L, SEA_Y + (i & 2 ? top : 0), (i & 4 ? hw : -hw));
    _c.project(A3.cam);
    if (_c.z < 1) vis = true;
    const sx = (_c.x + 1) / 2 * AW, sy = (1 - _c.y) / 2 * AH;
    if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
    if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
  }
  return vis ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

const _rc = has3D ? new THREE.Raycaster() : null;
const _o = has3D ? new THREE.Vector3() : null;
const _d = has3D ? new THREE.Vector3() : null;
/** DISPARO: rayo desde el morro. Devuelve { zone, point, dist } del primer pedazo de buque
 *  tocado — la chapa TAPA, asi que una zona del lado ciego no se puede batir: hay que volar
 *  hasta verla. null si el tiro paso de largo. */
export function shootRay(from, dir, maxDist) {
  if (!A3.ready || !A3.ship || !A3.ship.visible) return null;
  _o.set(from.x, from.y, from.z); _d.set(dir.x, dir.y, dir.z).normalize();
  _rc.set(_o, _d);
  _rc.far = maxDist || 2000;
  const hits = _rc.intersectObjects(A3.ship.children, false);
  if (!hits.length) return null;
  return { zone: hits[0].object.userData.zone || null, point: hits[0].point, dist: hits[0].distance };
}

const _wp = has3D ? new THREE.Vector3() : null;
/** Posicion en el MUNDO de una zona critica (la boca del cañon AA que dispara). */
export function zoneWorldPos(id) {
  if (!A3.ready || !A3.ship) return null;
  const m = A3.ship.children.find(c2 => c2.userData.zone === id);
  if (!m) return null;
  m.getWorldPosition(_wp);
  return { x: _wp.x, y: _wp.y, z: _wp.z };
}

/** Pinta una zona como destruida (chamuscado sobre el modelo). */
export function charZone(id) {
  if (!A3.ship) return;
  const m = A3.ship.children.find(c2 => c2.userData.zone === id);
  if (m) m.material.color.set('#171b1f');
}

/** ¿El punto esta dentro del casco? (colision gruesa del avion contra el buque) */
export function hitsShip(x, y, z) {
  const L = SHIP_LEN, halfW = L * 0.09, top = shipDeck(L) + L * 0.16;
  return Math.abs(x) < L / 2 + 4 && Math.abs(z) < halfW + 4 && y < SEA_Y + top;
}

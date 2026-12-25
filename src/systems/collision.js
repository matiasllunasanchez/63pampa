// COLISIONES: resuelve todo lo que se toca en un frame de vuelo y reparte el puntaje.
//
// En orden: soldados (atropello a ras), obstaculos (choque letal / roce / bidon), misiles
// enemigos (esquive o muerte), balas propias (contra aeronaves, misiles y soldados) y misiles
// del jugador (blancos aereos + splash en tierra).
//
// REGLA DEL LIMITE: no mata al avion directamente. Cuando un choque seria fatal DEVUELVE una
// señal { death: causa } y el orquestador (game.js) llama a die(). Asi el modulo no depende del
// flujo de muerte, que vive en otro lado. Sin choque fatal devuelve false.

import { tiroALaOla, pasoBrecha, porLaBrecha } from '../core/brecha.js';
import { plane, cfg, stats } from '../core/state.js';
import { run } from '../core/run.js';
import { RAS_LIBRE, RADAR_DART } from '../data/tuning.js';
import * as rasante from './rasante.js';
import { geoActiva, geoPorPunto, esTierraEn, alturaSuelo, sueloEn, orillaS, ladoEn, geoExterna } from '../core/geografia.js';   // G1: agua o tierra, por punto
// AVERIAS: los impactos por DISPARO (bomba, misil, trazadora) pueden no matar, segun el modelo
// de vida elegido en OPCIONES. Chocar algo sigue matando siempre — ver core/damage.js.
import * as dmg from './damage.js';
import { tickFragata } from './fragata.js';
import { obstacles, soldiers, bullets, missiles, pmissiles, parts, prune, estallidos } from '../core/world.js';
import * as blancoSys from './blanco.js';
import { balaTope } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { BOMBA_G, BOMBA_PLANEO, BOMBA_REL_MAX, SPAWN_Z, TQ_ONDA_X, TQ_ONDA_Z } from '../data/tuning.js';
import { golpeTanque } from '../core/nafta.js';
import { impacta } from '../core/impactos.js';
import { anotaGolpe } from '../core/rotura.js';   // (23/12: que parte del avion pego)
import { proj, popup, golpeTexto, explodeAt, bloodBurst, columnaBomba, morir, stepDestruccion, estallido, piqueMunicion, espumaRompe } from '../core/fx.js';
import { ESTALLIDO, OLA_CRESTA } from '../data/tuning.js';
import { bombaInfo } from '../data/bombas.js';
import { CHUNK_LIFE, chunkSeFue, ONDA_T } from '../data/despiece.js';
import { sfxOne, sfxEn, beep, boom, duck, balaAlAgua } from '../systems/audio.js';
import { T } from '../core/i18n.js';
import { P } from '../data/palette.js';
import { PZ } from '../render/ctx.js';
import { topeCarril } from '../core/zigzag.js';
import { ZZ_PARED_TALUD, ZZ_LADERA_RAFAGA, ZZ_LADERA_RAF_CD, AVES_PISO, AVES_TECHO } from '../data/tuning.js';
import { DEFENSAS } from '../data/defensas.js';
import { AA_Z0, AA_Z1, AA_CD, MANPAD_Z0, MANPAD_Z1, MANPAD_CD, shoreAt, SAND_W, SPAWN_X,
  OLA_SPD, OLA_FACE_KILL, OLA_SCRAPE_FRAC, OLA_ROMP_Z, OLA_GIGANTE } from '../data/tuning.js';
import { descargaEn } from './tormenta.js';
import { cartel } from '../core/cartel.js';
// LAS OLAS USAN EL ROCE QUE YA EXISTE, no uno nuevo (SPEC_AGUA_OLAS §6.1): `scrapeLimit` es la
// misma funcion que mide el margen contra el agua en el vuelo normal, y por eso `npm run feel`
// sigue dando los mismos numeros — la ola no recalibra nada, solo adelanta donde esta el agua.
import { scrapeLimit } from '../core/physics.js';
// y la ALTURA se evalua contra el mismo bulto que dibuja el mar: una sola fuente de verdad
import { olaBump, seaH as seaBase, climaDe, entraEnOla } from '../core/sea.js';
import { sueloDelTiro } from '../core/suelo_tiro.js';
import { upgrade } from '../core/upgrade.js';
import { chispazo } from '../core/fx.js';
import { hitbox, planeBox, hullReach, HULL_Y, SOLDIER, isSoftStruct, globoToca, partes, radioToca, radioPartes } from '../core/hitbox.js';
import { mvTight } from '../data/moves.js';
// EL SIDEWINDER (30/9/2026): la cuenta de su vuelo, pura, y la voz de Puma que avisa cuando quebrar
import { lanzarFrente, pasoAim9, quiebreGrupal, perderPorTurbo } from '../core/aim9.js';
import { AIM9, ADEN, PIQUE, SENUELO_TQ, CHAPITAS, BOOST_PIERDE, RADIOSONDA } from '../data/tuning.js';
import { hablar } from '../core/voz.js';

/** Golpe NO letal (nube de explosion, bandada): sacude, frena y quema combustible — castiga sin
 *  derribar. El daño real del juego sigue siendo binario (chocar = morir); esto es friccion. */
/** LA ESQUIRLA (PLAN_FALLAS, modos sueltos): una explosion que te agarra cerca la ANOTA y el orquestador
 *  tira el dado de dañar un sistema (data/fallas.js). Una por segundo y medio: el hongo cobra cada cuadro. */
function esquirlaCerca() {
  if (run.t - (run.esquirlaT === undefined ? -9 : run.esquirlaT) < 1.5) return;
  run.esquirlaT = run.t; run.esquirlas = (run.esquirlas || 0) + 1;
}
// (17/12, el autor via DEMO: "DAÑO LEVE" deja de ser un texto) — el golpe ahora SACA VIDA, poca: `cause` dice que te pego
// (para el "-N" rojo que vuela a SALUD, con su palabra) y GOLPE_LEVE cuanto (systems/damage.js golpeLeve)
const GOLPE_LEVE = { death_birds: 6, death_onda: 8, chico: 10 };
function softHit(cause, f) {
  const m = f === undefined ? 1 : f;                 // intensidad: 1 = onda expansiva / bandada
  run.spd = Math.max(34, run.spd * (1 - 0.14 * m));
  if (cfg.fuelOn) run.fuel = Math.max(0, run.fuel - 4 * m);   // (6/12: sin COMBUSTIBLE no hay bidones, y el tanque quedaba en 0 para siempre)
  run.shake = Math.min(7, run.shake + 3.2 * m);
  if (cause) dmg.golpeLeve(cause, GOLPE_LEVE[cause] || GOLPE_LEVE.chico);
  boom(0.1 * m); if (m > 0.5) sfxOne('waveFly');
}

/** PASAR POR UNA EXPLOSION (ESTALLIDO en data/tuning.js): cada una viaja con el mundo y se cobra
 *  UNA vez, cuando llega a la profundidad del avion — o en el acto, si nacio pegada a el ("explota
 *  a la par"). Recien nacida mata; joven, saca vida; vieja, es humo. Devuelve la causa si mata. */
function cruzarEstallidos(dt) {
  let muerte = null;
  for (const e of estallidos) {
    e.z -= run.spd * dt; e.t += dt;
    if (e.cobrado || muerte || e.z > PZ + 1) continue;
    e.cobrado = true;
    if (e.z < PZ - 4) continue;                                   // nacio atras tuyo: no la cruzas
    if (Math.abs(plane.x - e.x) > e.r || Math.abs(plane.y - e.y) > e.r * ESTALLIDO.ALTO) continue;
    if (e.t < ESTALLIDO.MATA_T) muerte = 'death_estallido';
    else if (e.t < ESTALLIDO.DANA_T) {
      // "QUITARTE VIDA NOMAS": con salud (INTEGRIDAD/VISUAL) cuesta un tercio; en ESCUADRON, donde
      // cualquier impacto se lleva el avion, es la onda de siempre —sacude, frena y quema nafta—,
      // la misma del hongo de la bomba. Si no, la diferencia con "te elimina" no existiria.
      if (dmg.shown()) {
        if (dmg.takeHit('death_onda')) muerte = 'death_onda';   // (17/12: sin el DAÑO LEVE: el "-N ONDA EXPANSIVA" ya lo dice)
      } else softHit('death_onda');
      esquirlaCerca();
    }
  }
  prune(estallidos, e => e.z > PZ - 6);
  return muerte;
}


/** A que profundidad pega en el agua lo que te paso de largo: delante del avion, a PIQUE.ADELANTE m
 *  mas un poco al azar (ver `piqueMunicion`). */
const piqueAdelante = () => PZ + PIQUE.ADELANTE + Math.random() * PIQUE.ADELANTE_VAR;

// el turbo del cuadro anterior: la tirada de BOOST_PIERDE es al PRENDERLO (el flanco), no mientras se lo sostiene
let turboAntes = false;

export function collisionSystem(dt) {
  { const m = cruzarEstallidos(dt); if (m) return { death: m }; }
  // soldados: corren y se acercan; atropellarlos a ras del suelo = MUCHÍSIMOS puntos
  for (const sd of soldiers) {
    if (sd.dead) continue;
    if (sd.prone > 0) { sd.prone -= dt; sd.z -= run.spd * dt; continue; }   // cuerpo a tierra: no corre
    sd.z -= run.spd * dt;
    sd.x += sd.dir * (sd.v || 6) * dt;                        // corren en diagonal (costa: mas rapido)
    if (sd.z <= PZ + SOLDIER.zFront && sd.z > PZ - SOLDIER.zBack
      // ATROPELLAR EN LA LOMA (T3): la altura del soldado se mide desde SU suelo, no desde el cero
      // del mundo. Sin esto, en el lomo de una loma el avion no puede bajar de gy+0.5 y nunca
      // llegaria a `SOLDIER.top`: la infanteria de las alturas seria invulnerable por accidente.
      && Math.abs(plane.x - sd.x) < SOLDIER.hw + planeBox(mvTight(run.mv)).pw
      && plane.y < (sd.gy || 0) + SOLDIER.top) {
      sd.dead = true;                                        // pase rasante: cabeza / impacto de aire
      sfxOne('body');                                        // impacto de cuerpo (una variante al azar)
      const pts = Math.round(120 * run.multShow);                // escala con el multiplicador (a ras = brutal)
      run.score += pts; stats.soldiers++;
      const s = proj(sd.x, 0, PZ); popup(s.x, s.y - 10, '+' + pts, P.warn);
      bloodBurst(s.x, s.y, 18);                               // sangre + tierra
      run.bloodSplat = Math.min(1, run.bloodSplat + 0.5);             // mancha el sprite (se desvanece)
      // ARRASAR CUESTA: cada cuerpo golpea la celula. Es poquito (0.12 de un golpe normal), pero
      // se acumula — una pasada larga sobre una columna te deja sin nafta y sin velocidad. El
      // puntaje sigue siendo altisimo: es un canje, no un castigo.
      softHit(null, 0.12);
      // los de al lado SE TIRAN AL SUELO: ven venir el avion y se cubren. Ademas de leerse bien,
      // los saca de la carrera un momento (dejan de correr y de poder ser atropellados).
      for (const o2 of soldiers) {
        if (o2 === sd || o2.dead || o2.prone > 0) continue;
        if (Math.abs(o2.z - sd.z) < 16 && Math.abs(o2.x - sd.x) < 11 && Math.random() < 0.7)
          o2.prone = 1.1 + Math.random() * 1.2;
      }
    }
  }
  prune(soldiers, sd => sd.z > -6 && !sd.dead);

  // obstáculos
  for (const o of obstacles) {
    // el jet viene de frente (cierra mas rapido) y la OLA RUEDA hacia vos: su velocidad propia se
    // SUMA a la relativa, que es lo que hace que una ola se te venga encima aunque frenes
    // (la OLA GIGANTE viene con el temporal: de lejos casi acompaña al avion —el horizonte que se levanta de a
    // poco— y se le viene encima a la velocidad de todo recien cuando ya esta formada; ver OLA_GIGANTE.VEL)
    if (o.kind === 'gigante') {
      const G = OLA_GIGANTE, u = Math.max(0, Math.min(1, (G.Z_NACE - o.z) / (G.Z_NACE - G.Z_LLENA)));
      o.z -= run.spd * (G.VEL[0] + (G.VEL[1] - G.VEL[0]) * u * u) * dt;
    } else o.z -= (run.spd + (o.type === 'jet' ? 45 : o.type === 'ola' ? OLA_SPD : 0)) * dt;
    // LA OLA NO SE METE EN TIERRA (6/12, el autor: "a veces hay olas y fauna de agua en tierra OJOOO… cuando ESTOY ENTRANDO en
    // la zona de tierra pero mi avion esta sobre el agua"): rueda hacia vos mas rapido que el mundo, asi que la que nacio en el
    // agua llega a la tierra que hay entre ella y el avion. Ahi rompe y se acaba (el suelo, donde esta ELLA, no el avion)
    if (o.type === 'ola') pasoBrecha(o, run.t);
    if (o.type === 'ola' && esTierraEn(o.x || 0, run.dist + o.z)) { o.z = -99; o.done = true; continue; }
    // ESCOMBRO EN VUELO (PLAN_DESTRUCCION D0): el pedazo ademas de retroceder con el mundo lleva
    // SU inercia — el `vz` es velocidad RELATIVA al mundo, por eso se suma encima del scroll. Es
    // lo que hace que lo que reventaste salga disparado hacia adelante en vez de quedarse clavado.
    if (stepDestruccion(o, dt)) continue;   // escombro, secundarias y humo: FX puro, no colisiona
    // BOMBA cayendo: baja hasta el suelo y ahi se convierte en HONGO (obstaculo de nube)
    if (o.type === 'bomb' && o.y > 0) {
      // EL SEA SLUG pica: acelera al bajar y cruza de costado. Deja su estela (el camino, en el marco
      // del mundo) para que el render la dibuje entera.
      if (o.slug) {
        o.vy += 13 * dt; o.x += (o.vx || 0) * dt;
        o.trT = (o.trT || 0) - dt;
        if (o.trT <= 0) { o.trT = 0.035; o.tr.push({ x: o.x, y: o.y, dz: 0 }); if (o.tr.length > 60) o.tr.shift(); }
      }
      o.y -= o.vy * dt;
      if (o.y <= 0.4) {
        o.y = 0; o.type = 'boom'; o.boomT = 0;
        explodeAt(o.x, 0, o.z, true); run.shake = Math.min(7, run.shake + (o.z < 90 ? 3 : 1.2));
        sfxEn('exXheavy', o.z);   // el bombardeo es lo mas fuerte que suena en el juego
        for (const sd of soldiers) {                        // la explosion barre soldados cercanos
          if (!sd.dead && Math.abs(sd.z - o.z) < 9 && Math.abs(sd.x - o.x) < 8) {
            sd.dead = true; const ss = proj(sd.x, 0, sd.z); bloodBurst(ss.x, ss.y, 6);
          }
        }
      }
    }
    // LA ROMPIENTE ROMPE (SPEC_AGUA_OLAS F4.2). A OLA_ROMP_Z la pared deja de ser una loma que
    // avanza y se vuelve una ola que REVIENTA: la cresta se enrula hacia adelante (lo dibuja
    // render/world.js con `breakT`), estalla una nube de espuma y empieza a RUGIR.
    //
    // El rugido es lo que la separa de la marejada ANTES de que se vea la forma: la marejada
    // viene callada y esta se anuncia. Es la misma regla del telegrafo, pero por el oido.
    // LA OLA GIGANTE CRECE MIENTRAS SE ACERCA (13/11): nace chica en el horizonte y llega a su altura entera
    // en Z_LLENA. Viene CALLADA y NEGRA (14/11): recien a G.REVELA se descubre — el primer rayo detras, el
    // cartel y su ruido — y despues un par de rayos mas (G.RAYOS en total) que la recortan de contraluz.
    if (o.type === 'ola' && o.kind === 'gigante') {
      const G = OLA_GIGANTE, u = Math.max(0, Math.min(1, (G.Z_NACE - o.z) / (G.Z_NACE - G.Z_LLENA)));
      o.h = o.hMax * (G.H0 + (1 - G.H0) * u * u * (3 - 2 * u));
      if (!o.revelada && o.z < G.REVELA) {
        o.revelada = true; o.reveladaT = run.t; o.rayoT = run.t;
        sfxOne('olaGigante');
        cartel(T('ola_gigante'), '#9fc3ff', T('ola_gigante_sub'), { alerta: true });
      }
      if (o.rayos < G.RAYOS && o.z > 120 && run.t >= o.rayoT) {
        descargaEn(0.2 + Math.random() * 0.6, o.z);
        o.rayos++;
        o.rayoT = run.t + G.RAYO[0] + Math.random() * (G.RAYO[1] - G.RAYO[0]);
      }
      if (!o.ruge && o.z < 260) { o.ruge = true; sfxOne('olaGigante', 1); run.shake = Math.min(7, run.shake + 2); }
    }
    if (o.type === 'ola' && o.kind === 'rompiente' && !o.breakT && o.z < OLA_ROMP_Z) {
      o.breakT = run.t;
      // ES AGUA, NO UN IMPACTO (23/11, el autor: "se escucha y salen chispas como si las cosas chocaran algo invisible"):
      // espuma blanca y el mar rompiendo, no las chispas naranjas de `explodeAt` ni el golpe seco de `boom`
      espumaRompe(o.x, o.h * 0.8, o.z);
      sfxOne('olaGigante', 0.3);
    }
    // RUGIDO sostenido mientras rompe: cadencia baja y ganancia por distancia (§F4.3 — no un
    // loop nuevo, el `boom()` procedural que ya existe).
    if (o.breakT && o.z > 4 && o.z < OLA_ROMP_Z) {
      o.roarT = (o.roarT || 0) - dt;
      // (sin `boom`: los golpes cada 0,42 s se oian como choques. Lo que sigue rompiendo es espuma que salta en la cresta)
      if (o.roarT <= 0) { o.roarT = 0.42; if (o.z > 30) espumaRompe(o.x, o.h * 0.9, o.z); }
    }
    if (o.type === 'boom' || o.type === 'airboom' || o.type === 'salpica') o.boomT += dt;   // el hongo / la bola / la columna de agua
    // LA BANDADA VUELA EN LOS TRES EJES. Antes solo derivaba de costado, asi que todas las aves del
    // juego hacian lo mismo en el mismo eje. El rumbo se sortea al nacer (`rumboAve` en
    // data/tuning.js) y aca solo se APLICA — mismo reparto que el movimiento propio de los
    // enemigos. Las que sortearon quietas tienen los tres en cero y no entran en ninguna cuenta.
    if (o.type === 'birds') {
      // (la DESPARRAMADA se va del mundo a los 3 s: ya volo cada uno para su lado)
      if (o.disp && run.t - o.disp.t0 > 3) { o.z = -99; o.done = true; continue; }
      o.x += o.bvx * dt;
      if (!o.adorno) o.x = topeCarril(o.x, run.dist + o.z, ZZ_PARED_TALUD);   // (las de ADORNO viven afuera del carril)
      if (o.bvy) {
        o.y += o.bvy * dt;
        // REBOTAN contra el piso y el techo en vez de clavarse ahi: una bandada que llega al borde
        // y se queda pegada se lee peor que una que nunca se movio. El piso NO es el mar: es el
        // techo de la banda del x10 (ver SPAWN_Y.birds) — las aves no bajan a donde el juego te
        // pide que vueles.
        if (o.y < AVES_PISO) { o.y = AVES_PISO; o.bvy = -o.bvy; }
        else if (o.y > AVES_TECHO) { o.y = AVES_TECHO; o.bvy = -o.bvy; }
      }
      // el eje de PROFUNDIDAD es una fraccion de la velocidad del mundo: la bandada que viene hacia
      // vos llega un poco antes y la que se va te deja pasar. No se toca el avance del pasillo.
      if (o.bvz) o.z += o.bvz * dt;
    }
    // EL GLOBO METEOROLOGICO (14/12, RADIOSONDA): sube solo y el viento de costado lo corre; cortado, la esfera se escapa
    // para arriba y la caja cae; reventado, cae la caja. Se va arriba de TECHO o cuando la caja toca el agua
    if (o.type === 'radiosonda') {
      const R = RADIOSONDA;
      o.y += (o.cortada ? R.CORTE.ESCAPA : R.SUBE) * dt;
      o.x += ((run.vientoLado || 0) * R.DERIVA + Math.sin(run.t * 0.7 + o.ph) * 0.4) * dt;
      if (o.cortada || o.reventada) {
        if (o.cajaY == null) { o.cajaY = radioPartes(o).cajaY; o.cajaVy = 0; }
        o.cajaVy -= R.CAE * dt; o.cajaY += o.cajaVy * dt;
        if (o.cajaY < 0) { o.cajaY = -50; if (o.reventada || o.y > R.TECHO) o.z = -99; }
      }
      if (!o.reventada && o.y > R.TECHO && (o.cajaY == null || o.cajaY < 0)) o.z = -99;
    }
    // MOVIMIENTO PROPIO (cfg.enemyMove): la personalidad se sortea en spawn.js (sway / drive /
    // home) y aca solo se APLICA — con la llave del menu apagada quedan plantados donde nacieron.
    // (los blancos de PRACTICA del tutorial se mueven siempre: el tutorial no lleva la llave — 26/11, "los globos no se mueven")
    if (cfg.enemyMove || o.practica) {
      // (el globo con RAFAGA del tutorial: tirado siempre para el lado del viento, a rachas)
      // (28/11, "el efecto viento es horrible, hacelo mas fluido"): la racha es una envolvente LENTA (dos senos de
      // periodo ~5 s y ~8 s) y el globo la sigue con inercia — deriva y vuelve, nunca da tirones. o.racha (0..1) la
      // leen el dibujo (firuletes) y el empuje al avion
      if (o.viento) {
        const g = 0.5 + 0.32 * Math.sin(run.t * o.mvW * 1.25 + o.ph) + 0.18 * Math.sin(run.t * o.mvW * 0.77 + o.ph * 2.3);
        o.racha = o.racha === undefined ? g : o.racha + (g - o.racha) * Math.min(1, dt * 1.6);
        o.x = o.xa + o.viento * o.mvA * (0.25 + 0.75 * o.racha);
      }
      else if (o.mvA) o.x = o.xa + Math.sin(run.t * o.mvW + o.ph) * o.mvA;   // oscila alrededor del ancla
      if (o.home && o.z > PZ + 10) {
        // el caza corrige el ANCLA hacia tu carril (tope o.home u/s). El tejido sinusoidal va
        // encima: no es un misil que clava el rumbo, es un avion que se te cruza.
        o.xa += Math.max(-o.home, Math.min(o.home, (plane.x - o.xa) * 0.9)) * dt;
      }
      if (o.vx && !o.real) {
        o.x += o.vx * dt;
        // rebote en los bordes del carril: los vehiculos de la costa no se meten al agua, y la
        // fragata (mast) y los de tierra rebotan en el limite de spawn
        const right = (o.type === 'radar' || o.type === 'aatruck') && cfg.terrain === 'coast'
          ? shoreAt(run.dist + o.z) - SAND_W - 2 : SPAWN_X;
        if (o.x > right) { o.x = right; o.vx = -Math.abs(o.vx); }
        else if (o.x < -SPAWN_X) { o.x = -SPAWN_X; o.vx = Math.abs(o.vx); }
      }
      // EL CALLEJON TAMBIEN LOS TOPA (zigzag Z3.b). Nacer en un carril seguro no alcanza: estos se
      // mueven solos y se meten en la roca — el censo del fixture encontro 21 globos enterrados en
      // una sola corrida. Un obstaculo adentro de la tierra es invisible y mata, que es la peor
      // combinacion que hay. Sin paredes, `topeCarril` devuelve la x tal cual.
      // los de la LADERA (zigzag Z5) quedan exentos: estan PARADOS ARRIBA del cerro, no metidos
      // adentro. El tope mira la x y la altura del cerro, no la del objeto, asi que sin esta
      // excepcion los empujaria al agua — que es exactamente lo contrario de lo que se busca.
      if (!o.enLadera && !o.real) {
        const tx = topeCarril(o.x, run.dist + o.z, ZZ_PARED_TALUD);
        if (tx !== o.x) { o.x = tx; if (o.vx) o.vx = -o.vx; if (o.xa !== undefined) o.xa = tx; }
      }
    }
    if (o.real) tickFragata(o, dt, plane, PZ, run.defK || 1);
    // BARCAZA navegando: entra de la derecha hacia la playa; al TOCAR la costa encalla y
    // desembarca su patrulla (que sale corriendo hacia la izquierda)
    if (o.type === 'lcu' && o.sailing) {
      // (23/12, el autor: barcazas "pegadas" en el pasto): la orilla es la que se DIBUJA. En las costas con tramos (core/geografia.js) la playa se
      // corre y puede quedar del otro lado, y esta seguia mirando la de siempre: encallaba en el campo
      const wzL = run.dist + o.z, tramo = geoActiva() && sueloEn(wzL) === 'coast', la = tramo ? ladoEn(wzL) : 1, sh = tramo ? orillaS(wzL) : shoreAt(wzL);
      o.lado = la; o.x -= la * 7 * dt;
      if (la * o.x <= sh + 1.5) {
        o.sailing = false; o.beached = true; if (tramo) o.x = la * (sh + 1.5);
        for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) soldiers.push({
          x: la * (sh - SAND_W - 1 - Math.random() * 4), z: o.z + (Math.random() * 14 - 7),
          ph: Math.random() * 6, dir: -la, v: 9,
        });
      }
    }
    // (el GLOBO se decide a la profundidad del avion y no 1,5 adelante: un poco mas lejos se ve un poco corrido hacia el
    // centro, y lo que se compara tiene que ser lo que se ve al cruzarlo — 27/11)
    if (!o.done && o.z <= PZ + (o.type === 'balloon' || o.type === 'radiosonda' ? 0 : 1.5)) {
      o.done = true;
      if (o.type === 'jet') run.jets++;
      // --- especiales sin colision dura ---
      // LA OLA (SPEC_AGUA_OLAS F1). Tres desenlaces, y el del medio es la regla de oro del plan:
      // rozar la CRESTA no mata. Lo que mata es la CARA — el frente por debajo de OLA_FACE_KILL.
      // Sin el roce generoso la mecanica es injusta, porque la ola tapa el horizonte justo cuando
      // hay que decidir.
      //
      // La altura se evalua contra el MISMO bulto que dibuja el mar (olaBump de core/sea.js), no
      // contra una caja: lo que ves es lo que te mata. Y en la brecha el bulto YA vale casi cero,
      // asi que pasar por el hueco sale gratis sin un solo `if` extra.
      if (o.type === 'ola') {
        const hAqui = olaBump(o, plane.x - o.x, 0);
        // (25/12) por el hueco que abriste a cañonazos: te empapas; el borde raspa, no mata
        const brecha = porLaBrecha(o, plane.x) && plane.y < o.h + 3; if (brecha) run.brechaPaso = plane.x;
        // MANTENER RASANTE TE SALVA DE LAS OLAS (8/10, el autor: "mantener rasante debe evitar daños de
        // olas, no de objetos como barcazas"): con el poder o el estado RASANTE la ola se atraviesa —
        // espuma y sacudon, sin cara que mate ni cresta que cobre. Lo demas sigue chocando igual.
        // LA GIGANTE NO PERDONA (14/11, el autor: "si la choco muero"): ni rasante, ni aguante, ni roce de la
        // cresta — o la pasas por arriba (el radar) o te traga
        if (o.kind === 'gigante') {
          if (plane.y < hAqui + 1.2) { run.gigMata = true; return { death: 'death_sea', gigante: true }; }   // (ni la corrida del rasante: RAS_LIBRE)
          continue;
        }
        // (7/12, el autor: "Las olas no me estan matando, deberian"): el estado de AGUANTE ya no las atraviesa — solo el PODER
        // (RAS_LIBRE.OLAS, 15/12: en la corrida de esquive la ola es una amenaza mas — su cara corta el poder, ver game.js)
        if (hAqui > 0.25 && rasante.active() && !(rasante.libre() && RAS_LIBRE.OLAS)) {
          if (plane.y < hAqui + 1.2) { run.shake = Math.min(7, run.shake + 1.2); if (!sfxOne('waterNear')) boom(0.06); }
          continue;
        }
        if (hAqui > 0.25) {
          // (7/12) MATA EL CUERPO QUE SE VE: el mar de fondo ahi + el bulto (antes solo la cara, el 55 % de abajo: a 2,4 m una
          // marejada de 3 se cruzaba con un roce). Lo que roza es la ESPUMA de arriba (OLA_CRESTA, la de render/oclusion.js)
          const base = seaBase(plane.x, run.dist + PZ, run.t, climaDe(cfg)), espuma = (OLA_CRESTA.GROSOR + OLA_CRESTA.GROSOR_H * o.h) * 1.35;
          if (plane.y < base + hAqui && !brecha) return { death: 'death_sea' };
          if (plane.y < base + hAqui + espuma) {
            // CRESTA: cepillarla cuesta margen de roce — el sistema que ya existe (core/physics),
            // no uno nuevo. Si el margen ya estaba gastado, esta te cobra la cuenta.
            // Con chapa, lo que cobra es ESCUDO (y lo que falte, chapa), como el roce del vuelo.
            const limO = scrapeLimit(run.spd, run.boost);
            if (dmg.shown()) {
              run.scrapeT = Math.min(limO, run.scrapeT + limO * OLA_SCRAPE_FRAC);
              if (dmg.roce(limO * OLA_SCRAPE_FRAC, limO)) return { death: 'death_sea' };
            } else {
              run.scrapeT += limO * OLA_SCRAPE_FRAC;
              if (run.scrapeT >= limO) return { death: 'death_sea' };
            }
            run.shake = Math.min(7, run.shake + 2.2);
            const sp = proj(plane.x, plane.y, PZ);
            for (let i = 0; i < 14; i++) parts.push({
              x: sp.x + (Math.random() - 0.5) * 26, y: sp.y + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 90, vy: -(30 + Math.random() * 70),
              life: 0.45 + Math.random() * 0.35, c: Math.random() < 0.6 ? P.foam : P.crest,
              r: 1.4 + Math.random(),
            });
            if (!sfxOne('waterNear')) boom(0.10);
          }
        }
        continue;                                                     // mas arriba: paso limpio
      }
      if (o.type === 'trench') continue;                              // decorado puro
      if (o.type === 'birds') {                                       // la bandada DAÑA, no derriba
        if (o.adorno || o.disp) continue;                             // (la de ADORNO no se choca; la DESPARRAMADA, tampoco)
        if (Math.abs(plane.x - o.x) < 4.5 && Math.abs(plane.y - o.y) < 2.6) softHit('death_birds');
        continue;
      }
      if (o.type === 'bomb') {
        // bomba EN EL AIRE: chocarla la detona AHI y mata. La bola de fuego queda flotando a la
        // altura del impacto (airburst), no como el hongo que crece desde el suelo.
        if (Math.abs(plane.x - o.x) < 2.2 && Math.abs(plane.y - o.y) < 2.4) {
          o.type = 'airboom'; o.boomT = 0; o.done = false;   // se sigue dibujando tras la muerte
          explodeAt(o.x, o.y, o.z, true); sfxOne('exXheavy');
          if (dmg.takeHit('death_bomb')) return { death: 'death_bomb' };
          continue;
        }
        continue;
      }
      if (o.type === 'airboom' || o.type === 'salpica') continue;
      // EL GLOBO METEOROLOGICO (14/12): la esfera y la caja derriban; la CUERDA (y el paracaidas) se corta —pasar entre las
      // dos es la jugada—: puntos, la esfera se escapa para arriba y la caja cae al mar
      if (o.type === 'radiosonda') {
        if (o.reventada) continue;
        const { pw: rpw, ph: rph } = planeBox(mvTight(run.mv));
        const toca = radioToca(o, plane.x, plane.y, rpw, rph);
        if (toca === 'esfera' || toca === 'caja') {
          sfxOne('exXsmall'); o.reventada = true;
          morir(o, { vz: run.spd, vy: 4 }, 0, 'choque');
          return { death: 'death_radiosonda' };
        }
        if (toca === 'cuerda' && !o.cortada) {
          o.cortada = true;
          const pts = Math.round(RADIOSONDA.CORTE.PTS * run.multShow);
          run.score += pts; stats.air++; run.shake = Math.min(6, run.shake + 1.2);
          const s = proj(o.x, plane.y, PZ); popup(s.x, s.y - 10, T('radioCortada') + ' +' + pts, P.warn);
          sfxOne('graze');
        }
        continue;
      }     // ya detonada / la columna de agua: solo dibujo
      if (o.type === 'boom') {                                        // meterse en el hongo: daño
        // zona de daño acompaña al dibujo (que ahora es TRIPLE): alto 9→36, ancho ±10
        const top = 9 + Math.min(1, o.boomT / 1.1) * 27;
        if (o.boomT < 4.5 && Math.abs(plane.x - o.x) < 10 && plane.y < top) { softHit('death_onda'); esquirlaCerca(); }
        continue;
      }
      // Las medidas salen de core/hitbox.js — la MISMA fuente que usa el overlay de depuracion
      // (cfg.hitboxes). Si estuvieran duplicadas, el overlay podria mostrar una caja y el juego
      // usar otra.
      const { hw, hh, oy } = hitbox(o);
      const { pw, ph: ph2 } = planeBox(mvTight(run.mv));
      let dx = Math.abs(plane.x - o.x) - (hw + pw);
      let dy = Math.abs(plane.y - oy) - (hh + ph2);
      // (5/12) LO QUE TIENE HUECOS se choca por PARTES (core/hitbox.js `partes`: los postes con su cable, la torre): toca si
      // toca alguna; para el ROCE vale la parte mas cerca (la que tenga el mayor de los dos margenes mas chico)
      const pp = partes(o); let caja = { x: o.x, hw, oy, hh };
      if (pp) {
        let mejor = Infinity;
        for (const q of pp) {
          const qx = Math.abs(plane.x - q.x) - (q.hw + pw), qy = Math.abs(plane.y - q.oy) - (q.hh + ph2);
          if (Math.max(qx, qy) < mejor) { mejor = Math.max(qx, qy); dx = qx; dy = qy; caja = q; }
        }
      }
      const reach = hullReach(o, hw);
      const hullHit = reach > 0 && Math.abs(plane.x - o.x) < reach + pw && plane.y < HULL_Y;
      if (o.type === 'fuel') {
        if (dx < 1.5 && dy < 1.5) {
          run.fuel = Math.min(100, run.fuel + 30); stats.fuelPicks++;
          const s = proj(o.x, o.y, PZ); popup(s.x, s.y, T('pickFuel'), P.foam);
          beep(700, 0.1, 'triangle', 0.05, 1000); o.z = -99;
        }
      } else if (o.type === 'balloon' ? globoToca(o, run.t, plane.x, plane.y, pw, ph2) : (dx < 0 && dy < 0) || hullHit) {
        if (isSoftStruct(o) && o.type !== 'tent') {
          // COSA CHICA (nido de ametralladoras, antiaereo de campaña...): del tamaño de un
          // soldado, asi que la choca y sigue. Golpea fuerte pero no derriba — ver SOFT_H.
          run.score += Math.round(90 * run.multShow); stats.air++;
          sfxOne('exXsmall');
          // D1: lo chico tambien se despieza. No te mata (es del tamaño de un soldado), pero se
          // ROMPE — pasarle por encima a un nido y verlo seguir ahi era la mitad del problema.
          // D2: y muere con SU receta (chispazo metalico, su humo), no con la explosion generica.
          morir(o, { vz: run.spd, vy: 4 }, 0, 'choque');
          softHit('death_' + o.type, 0.55);   // (17/12: "-N" con lo que era; sin palabra propia dice GOLPE)
          o.z = -99; o.done = true;
        } else if (o.type === 'tent') {
          // la carpa es lona: atravesarla no mata — la ARRASA, con premio (juego rasante puro)
          const pts = Math.round(200 * run.multShow);
          run.score += pts; stats.air++; run.shake = Math.min(6, run.shake + 2);
          const s = proj(o.x, 1, PZ); popup(s.x, s.y - 10, T('tentDown') + ' +' + pts, P.warn);
          sfxOne('exXsmall');
          // D1: la carpa deja JIRONES — lona liviana que vuela alto y lejos con tu velocidad.
          // Atravesarla sigue sin matar: la letalidad no se toca (§4.1), solo se ve el destrozo.
          // D2: y SIN bola de fuego — es lona: jirones y polvo (por eso va por morir(), que sabe
          // que esta receta no tiene bola).
          morir(o, { vz: run.spd, vy: 8 }, 0, 'choque');
          o.z = -99; o.done = true;
        } else {
          // ---- D1: LA DESTRUCCION MUTUA (PLAN_DESTRUCCION) ----
          // Hasta acá, chocar contra un destructible te mataba a vos y el objeto quedaba INTACTO
          // mirando tus pedazos pasar. Ahora revienta también — y el impulso de SU despiece es TU
          // velocidad: los pedazos salen disparados hacia adelante, mezclados con los tuyos.
          //
          // LA LETALIDAD NO CAMBIA (§4.1): abajo se devuelve la misma muerte de siempre. Esto es
          // presentación, no gameplay — embestir sigue costando el avión.
          //
          // El acantilado queda afuera: es terreno, no un objeto. Reventarlo sería mentir sobre
          // de qué está hecho el mundo.
          anotaGolpe(plane.x, plane.y, caja, pw, ph2);
          if (o.type !== 'cliff' && !o.real) {   // (la fragata grande sigue ahi: un avion no la borra)
            sfxOne(o.type === 'depot' || o.type === 'lcu' ? 'exXheavy' : 'exXsmall');
            morir(o, { vz: run.spd, vy: 4 }, 0, 'choque');
            o.z = -99; o.done = true;               // el objeto ya no está: sus restos son lo que queda
          }
          return { death: o.type === 'cliff' ? 'death_cliff'
          : o.type === 'mast' ? 'death_mast' : o.type === 'tree' ? 'death_tree'
          : o.type === 'tower' ? 'death_tower' : o.type === 'poles' ? 'death_wire'
          : o.type === 'flag' ? 'death_flag' : o.type === 'depot' ? 'death_depot'
          : o.type === 'aa' || o.type === 'aatruck' ? 'death_aagun' : o.type === 'radar' ? 'death_radar'
          : o.type === 'bldg' ? 'death_bldg' : o.type === 'lcu' ? 'death_lcu'
          : o.type === 'helo' ? 'death_helo' : o.type === 'jet' ? 'death_jet' : 'death_balloon' };
        }
      } else if (dx < 3 && dy < 3) {
        const pir = mvTight(run.mv);    // rozar EN PIRUETA: bonus grande (estilo)
        const pts = pir ? 250 : 75;
        run.score += pts; stats.grazes++; run.shake = Math.min(6, run.shake + 1.5);
        run.rocePts = (run.rocePts || 0) + pts;   // (la cuenta de los ROCES de VIENTOS: systems/puntosVientos.js)
        sfxOne('graze');                                 // roza1/roza2: el premio sonoro del roce
        // SOLO EL NUMERO, en grande: el texto ("ROZASTE") ocupaba el ancho de media pantalla y
        // tapaba justo lo que venia detras del obstaculo que acabas de rozar.
        const s = proj(o.x, oy, PZ);
        popup(s.x, s.y - 8, '+' + pts, pir ? P.accent : P.foam, true);
        boom(0.06, true);
      }
    }
    // ANTIAEREO: dentro de su banda de tiro larga un misil guiado cada AA_CD segundos
    if ((o.type === 'aa' || o.type === 'aatruck') && !o.done && o.hp > 0 && o.z > AA_Z0 && o.z < AA_Z1) {
      o.cd -= dt * (run.defK || 1);   // (ATAQUE COORDINADO: tiran mas lento)
      if (o.cd <= 0) {
        // LA MANGUERA (zigzag Z5): los de la ladera tiran DE A TRES seguidos y despues descansan.
        // Un cañon suelto es un punto que dispara; tres trazadoras juntas cruzando el pasillo son
        // una manguera, que es la imagen de San Carlos. Es la misma arma y el mismo dibujo — lo
        // unico que cambia es la cadencia.
        if (o.enLadera) {
          o.raf = (o.raf || 0) + 1;
          o.cd = o.raf < ZZ_LADERA_RAFAGA ? ZZ_LADERA_RAF_CD : (o.raf = 0, AA_CD * 1.35);
        } else o.cd = AA_CD;
        o.fireT = run.t;
        missiles.push({ x: o.x, y: 2, z: o.z, done: false });
        beep(760, 0.1, 'square', 0.05);
      }
    }
    // MISIL AL HOMBRO: uno por vez, con recarga larga, y solo dentro de su banda (mas corta que la
    // del Rapier: el tirador tiene que ver el avion)
    if (o.type === 'manpad' && !o.done && o.hp > 0 && o.z > MANPAD_Z0 && o.z < MANPAD_Z1) {
      o.cd -= dt * (run.defK || 1);   // (ATAQUE COORDINADO: tiran mas lento)
      if (o.cd <= 0) {
        o.cd = MANPAD_CD; o.fireT = run.t;
        missiles.push({ x: o.x, y: (o.gy || 0) + 1.6, z: o.z, done: false });
        beep(520, 0.12, 'sawtooth', 0.04, 900);
      }
    }
    // TRINCHERA argentina (decorado): tira rafagas y cada tanto ABATE un britanico cercano.
    // No colisiona ni recibe balas — es el otro lado del desembarco, contando la batalla.
    if (o.type === 'trench' && o.z > 25 && o.z < 215) {
      o.cd -= dt;
      if (o.cd <= 0) {
        o.cd = 1.3 + Math.random() * 1.8; o.fireT = run.t;
        let victim = null;
        for (const sd of soldiers) {
          if (!sd.dead && sd.dir === -1 && Math.abs(sd.z - o.z) < 55) { victim = sd; break; }
        }
        if (victim && Math.random() < 0.55) {
          victim.dead = true;
          o.shot = { x: victim.x, z: victim.z, t: run.t };    // para el trazo del disparo (render)
          const ss = proj(victim.x, 0, victim.z); bloodBurst(ss.x, ss.y, 5);
        }
      }
    }
    // CAZA ARMADO (spawn.js sortea cuales): en su pasada de ataque te tira un SIDEWINDER, o dos
    // (30/9/2026 — antes era una rafaga de trazadoras). Sale DE LEJOS, en la banda AIM9.FRENTE_Z,
    // para que se vea salir del caza y venir: apuntado a donde estabas y corrigiendo poco, se
    // esquiva corriendose (core/aim9.js). El segundo, si lo trae, sale AIM9.FRENTE_GAP despues.
    if (o.type === 'jet' && o.aim9 > 0 && !o.done && o.hp > 0 && o.z > AIM9.FRENTE_Z[0] && o.z < AIM9.FRENTE_Z[1]) {
      o.acd -= dt;
      if (o.acd <= 0) {
        // SALE DEL PILON DE UN ALA, y el segundo del otro. Sin `o.fireT`: esa marca enciende los
        // fogonazos de CAÑON en las raices del ala (render/world.js), y esto no es un cañonazo.
        o.acd = AIM9.FRENTE_GAP; o.aim9--;
        const px0 = o.x + (o.aim9 % 2 ? -2.4 : 2.4);
        missiles.push(lanzarFrente({ x: px0, y: o.y - 0.5, z: o.z }, { x: plane.x, y: plane.y, vx: plane.vx, vy: plane.vy || 0, spd: run.spd, pz: PZ }));
        // EL FOGONAZO de la ignicion bajo el ala: lo primero que se ve, antes que el misil
        const s = proj(px0, o.y - 0.5, o.z);
        for (let i = 0; i < 5; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30,
          life: 0.25 + Math.random() * 0.15, c: i < 2 ? '#fff1c8' : '#f06a2a', r: Math.max(1, s.k * 0.7) });
        beep(220, 0.3, 'sawtooth', 0.04, 900);   // el siseo del motor cohete
      }
    }
    // PUESTO con soldados adentro: una rafaga corta de trazadoras (rapidas, casi rectas) que
    // hay que esquivar. Dispara pocas veces — es presion, no una lluvia.
    if (o.type === 'bldg' && o.armed && !o.done && o.hp > 0 && o.shots > 0 && o.z > 90 && o.z < 200) {
      o.cd -= dt * (run.defK || 1);   // (ATAQUE COORDINADO: tiran mas lento)
      if (o.cd <= 0) {
        o.cd = 0.75; o.shots--; o.fireT = run.t;
        missiles.push({ x: o.x, y: o.h * 0.6, z: o.z, done: false, tracer: true });
        beep(300, 0.05, 'square', 0.04);
      }
    }
  }
  prune(obstacles, o => (o.z > 2 || (o.kind === 'gigante' && o.z > 0.3)) && !((o.type === 'boom' || o.type === 'airboom') && o.boomT > 6)
    && !(o.type === 'salpica' && o.boomT > o.dur)
    && !(o.type === 'chunk' && (o.chunkT > (o.vida || CHUNK_LIFE) || chunkSeFue(o)))
    && !(o.type === 'humo' && o.humoT > o.humoMax)
    && !(o.type === 'onda' && o.ondaT > ONDA_T));

  // misiles
  // VARIOS SIDEWINDER EN LA COLA Y UNA MANIOBRA (pedido del autor 1/10): los que vienen cerca se dan
  // entre ellos (core/aim9.js, `quiebreGrupal`). Se decide ACA, una vez por cuadro y antes de mover a
  // ninguno: si cada uno lo resolviera por su cuenta, el primero ya se habria ido de largo.
  if (run.mv) {
    const g = quiebreGrupal(missiles, { x: plane.x, y: plane.y, pz: PZ, maniobra: true });
    if (g.length) {
      stats.dodges += g.length;
      run.score += AIM9.CHOQUE_PTS * g.length;
      const s = proj(plane.x, plane.y, PZ);
      popup(s.x, s.y - 14, T('aim9_choque_pop', { n: g.length }) + ' +' + AIM9.CHOQUE_PTS * g.length, P.accent, true);
      if (g.some(m => m.rompe)) hablar('PUMA', T('aim9_chocaron'));
    }
  }
  // LA POSCOMBUSTION DE GOLPE (29/11, el autor: "si un misil te esta siguiendo y de repente usas postcombustion, deberia
  // tener ALTA chance de perderte"; BOOST_PIERDE en data/tuning.js): al prender el turbo, UNA tirada por cada misil guiado
  // que viene. El Sidewinder de la cola te pierde como sacudido (core/aim9.js `perderPorTurbo`); los del buque y de tierra
  // (Sea Dart, Sea Wolf / Sea Cat, el generico) dejan de corregir, se abren de costado y ya no te pueden pegar
  if (run.boost && !turboAntes) {
    for (const m of missiles) {
      if (m.done || m.cebo || m.senuelo || m.sinBlanco || m.tracer || m.tipo === 'aden') continue;
      if (Math.random() >= BOOST_PIERDE.P) continue;
      if (m.tipo === 'aim9') { if (perderPorTurbo(m)) m.turboPierde = true; continue; }
      if (m.z <= PZ) continue;
      m.sinBlanco = true; m.sinGuia = true;
      m.kx = (m.x >= plane.x ? 1 : -1) * BOOST_PIERDE.KICK;
      m.vx = (m.vx || 0) + m.kx;
    }
  }
  turboAntes = !!run.boost;
  for (const m of missiles) {
    // EL TANQUE COMO SEÑUELO (8/10, SENUELO_TQ): el misil que tomo un tanque soltado va contra EL —
    // sea del tipo que sea— y revienta ahi. Si el tanque ya se hundio, te perdio igual: pasa de largo
    // sin poder pegarte (done) y sigue con su movimiento de siempre.
    // …Y LAS CHAPITAS (8/10, CHAPITAS): la nube de aluminio es el mismo cebo con sus numeros. Se
    // diferencia en dos cosas: la nube NO se consume con el primer misil (es una nube, se lleva a
    // todos los que tomo), y si el estallido te queda cerca te sacude — "sin dañarme practicamente
    // nada, o poco": el golpe no letal, que frena y quema un poco de nafta.
    if (m.cebo) {
      const c = m.cebo, S = c.chapitas ? CHAPITAS : SENUELO_TQ;
      if (c.z >= 9999 || c.y < -1) { m.cebo = null; m.done = true; m.senuelo = true; }
      else {
        const dz = c.z - m.z;
        m.z += Math.sign(dz) * Math.min(Math.abs(dz), S.VEL * dt);
        m.x += (c.x - m.x) * Math.min(1, S.GIRO * dt);
        m.y += (c.y - m.y) * Math.min(1, S.GIRO * dt);
        if (Math.hypot(c.x - m.x, c.y - m.y, c.z - m.z) < S.RADIO) {
          // SE DESVIO AL COSTADO DE LA NUBE (CHAPITAS.EXPLOTA): no revienta — "lo de siempre", como un
          // misil esquivado. Sigue de largo hacia atras y abajo; si iba bajo, termina en el agua.
          // (3/12, el autor: "cuando tiro chaff pierdo el misil, esta bien, pero la animacion de perdida es horrible"):
          // antes iba a un segundo punto y desaparecia de golpe. Ahora te pierde como con la poscombustion (BOOST_PIERDE):
          // sin guia, se abre hacia el lado de la nube, va cayendo de a poco y sigue de largo con su humo hasta pasarte
          // (los 75 puntos los paga el bloque comun cuando pasa)
          // (17/12) EL MIRAGE DEL PERU ESQUIVA ALGUNOS (systems/peru.js): ese pasa de largo como el de la nube
          if (c.pasa === 1 || (c.esquiva && c.esquiva(m))) {
            const lado = Math.sign(c.dx || (m.x - plane.x) || 1);
            m.cebo = null; m.sinBlanco = true; m.sinGuia = true;
            m.kx = lado * BOOST_PIERDE.KICK; m.vx = m.kx; m.vy = -3; m.cae = 3;
            continue;
          }
          if (c.pasa === 2) {
            m.cebo = null; m.done = true; m.senuelo = true;
            if (m.y < PIQUE.BAJO) piqueMunicion(m.x, piqueAdelante(), 'misil');
            m.z = 0;
            continue;
          }
          explodeAt(c.x, c.y, c.z, false, true, true);
          boom(0.18, true); run.shake = Math.min(8, run.shake + 2.5);
          const s = proj(c.x, c.y, c.z);
          // (la BENGALA no dice nada, 8/10: "no debe decir texto BENGALA, debe verse la bengala brillando
          // entre medio de la nube" — el estallido ahi ya es la noticia)
          if (!c.esBengala && !c.aliado) popup(s.x, s.y - 12, T(c.chapitas ? 'chapitas_senuelo' : 'tanque_senuelo') + ' +' + S.PTS, P.accent, true);
          if (!c.chapitas && !c.aliado) c.z = 9999;   // (el Mirage del REGALO DEL PERU no se consume: game.js pasoPeru)
          else if (Math.hypot(c.x - plane.x, c.y - plane.y, c.z - PZ) < S.CERCA) { softHit(null, S.SOFT); esquirlaCerca(); }
          if (c.golpe) c.golpe(m);   // (17/12) …pero le pega: systems/peru.js (si lo voltea, su cebo se va a 9999)
          m.z = 0; m.done = true;
          run.score += S.PTS; stats.dodges++;
          continue;
        }
        // (3/12) yendo a la nube tambien echa humo, como en todo su vuelo (antes se cortaba al tomarla)
        if (Math.random() < 0.6) {
          const s = proj(m.x, m.y, m.z + 2);
          parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 0.45, c: P.dim, r: Math.max(1, s.k * 0.3) });
        }
        continue;
      }
    }
    // LA RAFAGA DEL HARRIER (systems/caza.js, ADEN en data/tuning.js): cada tiro va en linea recta
    // del cañon al punto FIJADO, llega a tu profundidad en ADEN.T y sigue de largo. No te sigue: si
    // en el aviso te corriste del punto, pasa; si seguis ahi, te mata.
    if (m.tipo === 'aden') {
      m.t += dt;
      const u = m.t / ADEN.T;
      m.x = m.x0 + (m.tx - m.x0) * u; m.y = m.y0 + (m.ty - m.y0) * u; m.z = m.z0 + (PZ - m.z0) * u;
      if (!m.done && u >= 1) {
        m.done = true;
        if (m.bien && Math.abs(plane.x - m.tx) < ADEN.R_X && Math.abs(plane.y - m.ty) < ADEN.R_Y) {
          explodeAt(plane.x, plane.y, PZ + 0.6, false, true, true);
          if (dmg.takeHit('death_aden')) return { death: 'death_aden' };
        } else {
          if (m.bien) { run.score += ADEN.PTS; stats.dodges++; }   // (23/12: el que ya iba mal no es un esquive tuyo)
          // EL TIRO QUE NO TE DIO PEGA EN EL AGUA, CORTO, delante tuyo (2/10): la rafaga levanta su
          // fila de piques — como en las fotos. (Delante y no donde "caeria" de verdad, detras: a
          // esta velocidad la camara lo pasa en una decima y no se lo veria nunca.)
          piqueMunicion(m.tx + (Math.random() - 0.5) * 4, piqueAdelante(), 'aden');
        }
      }
      if (m.t > ADEN.T + ADEN.PASA) m.z = 0;      // el prune de abajo se lo lleva
      continue;
    }
    // EL SIDEWINDER de los Harrier (core/aim9.js): el que te tira LA COLA desde atras y el que te
    // tiran los cazas de frente. Se resuelve ENTERO aca y no pasa por el bloque comun de abajo: el
    // de atras no te cruza de frente —llega desde la camara—, y los dos tienen su propia regla.
    if (m.tipo === 'aim9') {
      if (m.senuelo) {
        // CAMBIO DE PILOTO: ya se fue detras del que se retiro; sigue de largo y no te puede pegar
        m.done = true; m.z -= (run.spd + AIM9.FRENTE_V) * dt;
        continue;
      }
      // `boost`: LA POSCOMBUSTION, que con quiebres bruscos lo va atrasando hasta perderte (la otra
      // salida de atras, ademas de la maniobra en la zona — ver `evasion` en core/aim9.js)
      let ev = pasoAim9(m, dt, { x: plane.x, y: plane.y, vx: plane.vx, vy: plane.vy || 0,
        spd: run.spd, pz: PZ, maniobra: !!run.mv, tight: mvTight(run.mv), boost: run.boost, rel: run.tempoRel || 1 });
      if (m.turboPierde) { m.turboPierde = false; if (!ev) ev = 'pierde'; }   // (lo perdio la poscombustion de golpe: arriba)
      // LA ZONA: ahora una pirueta lo pierde. El grito lo armo quien lo tiro (systems/caza.js), que
      // es el que sabe si el duelo es mudo — sin texto, no se dice nada y queda el misil latiendo.
      if (ev === 'zona' && m.rompe) hablar(m.voz || 'PUMA', m.rompe);
      // EL PERDIDO SE CAE (2/10): sin blanco, el motor no lo sostiene para siempre — se va hundiendo
      // en arco hasta clavarse en el mar adelante, con su columna de agua. (Solo el ya perdido: el que
      // te esta siguiendo no cambia.)
      if (m.fase === 'perdido') {
        m.cae = (m.cae || 0) + PIQUE.CAE_G * dt;
        m.y -= m.cae * dt;
        if (m.y <= PIQUE.Y) { piqueMunicion(m.x, m.z, 'misil'); m.z = 0; continue; }
      }
      if (ev === 'pierde' || ev === 'cruza') {
        run.score += AIM9.PTS; stats.dodges++; boom(0.08, true);
        // (la cuenta por geometria, para el tutorial: systems/tutorial.js `misil`)
        run.misEsq = run.misEsq || {}; run.misEsq[m.modo] = (run.misEsq[m.modo] || 0) + 1;
        // el de frente que te cruzo BAJO termina en el agua, atras tuyo (2/10)
        if (ev === 'cruza' && m.y < PIQUE.BAJO) { piqueMunicion(m.x, piqueAdelante(), 'misil'); m.z = 0; continue; }
        // la radio lo festeja segun COMO lo perdiste: quebrando encima, o quemando y sacudiendolo
        if (ev === 'pierde' && m.rompe) hablar(m.voz || 'PUMA', T(m.porque === 'quemado' ? 'aim9_sacudido' : 'aim9_perdido'));
      }
      if (ev === 'impacto' && m.practica) {
        // EL DE PRACTICA DEL TUTORIAL no te mata (23/11): revienta cerca, sacude, y sale otro (game.js)
        explodeAt(m.x, m.y, Math.max(m.z, PZ + 3), false, false, true);
        run.shake = Math.min(7, run.shake + 3); m.z = 0;
        run.misGolpe = (run.misGolpe || 0) + 1;
        continue;
      }
      if (ev === 'impacto') {
        // TE ELIMINA (pedido del autor 30/9): `death_sidewinder` no esta en la tabla de daño de
        // core/damage.js, asi que es fatal en los tres modos, como el Sea Dart. Se lo pudo sacar.
        explodeAt(m.x, m.y, Math.max(m.z, PZ + 0.6), false, false, true);
        m.z = 0;                                    // el prune de abajo se lo lleva
        if (dmg.takeHit('death_sidewinder')) {
          // …Y LOS OTROS QUE VENIAN PEGADOS REVIENTAN EN LA MISMA BOLA (19/10, el autor: "choque con 2 sidewinder,
          // exploto el avion pero los sidewinder quedaron colgados ahi"): este `return` salteaba el prune y el
          // resto quedaba quieto en el aire con el mundo detenido de la muerte
          for (let j = missiles.length - 1; j >= 0; j--) {
            const o = missiles[j];
            if (o === m || o.done || o.tipo !== 'aim9') continue;
            if (Math.hypot(o.x - plane.x, o.y - plane.y, o.z - PZ) < 30) explodeAt(o.x, o.y, Math.max(o.z, PZ + 0.6), false, false, true);
            missiles.splice(j, 1);
          }
          const i = missiles.indexOf(m); if (i >= 0) missiles.splice(i, 1);
          return { death: 'death_sidewinder' };
        }
        continue;
      }
      if (ev === 'choca') {
        // SE DIERON ENTRE ELLOS, atras tuyo y a un costado (AIM9.CHOQUE_*). El LIDER del grupo queda
        // vivo como el estallido (core/aim9.js, `arde`; lo dibuja render/aim9.js) y pone el golpe:
        // chispas, sacudon, el trueno y el ducking. Los demas se borran — ya son parte de esa bola.
        if (m.fase === 'estallido') {
          const s = proj(m.x, m.y, m.z);
          for (let i = 0; i < 26; i++) {
            const a = Math.random() * 6.283, v = (40 + Math.random() * 110) * Math.min(1.8, s.k / 3 + 0.4);
            parts.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0.5 + Math.random() * 0.7,
              c: Math.random() < 0.5 ? '#ffd98a' : Math.random() < 0.6 ? P.accent : '#fff6d8', r: Math.max(1, s.k * 0.28) });
          }
          run.shake = Math.min(8, run.shake + 4.5); boom(0.2, true); duck(0.5);
          sfxOne('exMedium');
        } else m.z = 0;
        continue;
      }
      if (ev === 'fin') m.z = 0;
      continue;
    }
    if (m.tipo === 'wolf') {
      // EL SEA WOLF (systems/seawolf.js): mucho mas rapido, y guiado de verdad — copia TU velocidad
      // lateral y vertical y corrige hacia donde estas, asi que moverse parejo o volar bajo no lo
      // saca. Pero en su TRAMO CIEGO (los ultimos SW_CIEGO) ya no corrige: sigue con lo que traia.
      // Un quiebre ahi —cambiar de lado de golpe— lo hace pasar de largo; uno antes, lo corrige.
      // …y el SEA CAT (data/defensas.js) es el mismo misil con otros numeros: lento, corrige perezoso
      // y no lee tu velocidad (lo guia un operador a mano), asi que un quiebre temprano ya lo saca.
      const D = DEFENSAS[m.def] || DEFENSAS.wolf;
      m.z -= (run.spd + D.vel) * dt;
      if (m.senuelo) {
        // SEÑUELO (cambio de piloto): ya se fue detras del que se retiro (game.js, en la cinematica);
        // sigue de largo con lo que traia y no te puede pegar
        m.done = true;
      } else if (!m.sinGuia && m.z - PZ > D.ciego * (m.ck || 1) && !(m.pierde && Math.sin(m.z * 0.045) > 0.35)) {
        // (PLAN_DEFENSAS_BUQUE: el DIRECTOR del buque decide la guia — `gk`/`ck` si esta DAÑADO, `pierde`
        // si es el 910 confundido, que a ratos no corrige; `sinGuia` si esta FUERA: sigue derecho)
        const g = D.gana * (m.gk || 1);
        m.vx = Math.max(-D.lat, Math.min(D.lat, (D.copia ? plane.vx : 0) + (plane.x - m.x) * g));
        m.vy = Math.max(-D.lat, Math.min(D.lat, (D.copia ? plane.vy || 0 : 0) + (plane.y - m.y) * g));
      }
      m.x += (m.vx || 0) * dt; m.y += (m.vy || 0) * dt;
      // SU ESTELA (28/9: "los trayectos tienen que ser visibles"): el camino recorrido, punto a punto
      // en el marco del mundo (la profundidad corre con el mundo), para que el render dibuje la raya
      // entera desde el buque
      m.trT = (m.trT || 0) - dt;
      if (m.trT <= 0) { m.trT = 0.04; (m.tr || (m.tr = [])).push({ x: m.x, y: m.y, z: m.z }); if (m.tr.length > 60) m.tr.shift(); }
      for (const p of m.tr || []) p.z -= run.spd * dt;
    } else {
    // EL SEA DART ENCENDIENDOSE (3/12, data/tuning.js RADAR_DART.AVISO): se queda donde nacio hasta salir — no avanza ni
    // pega; el render dibuja el fogonazo y la nube del lanzamiento
    if (m.aviso > 0) { m.aviso -= dt; continue; }
    // trazadora (fuego de tierra): mas rapida y casi recta — se esquiva moviendose, no girando
    const trk = m.tracer ? 0.7 : 1;
    m.z -= (run.spd + (m.tracer ? 150 : 85)) * dt;
    // EL SEA DART SE QUEDA SIN GUIA (25/12, RADAR_DART.SOLO): de aca al final sigue derecho, al punto donde estabas
    if (m.tipo === 'dart' && !m.recta && !m.sinBlanco && !m.done) {
      const falta = (m.z - PZ - 1.2) / (run.spd + 85);
      if (falta > 0 && falta <= RADAR_DART.SOLO) {
        const tope = v => Math.max(-RADAR_DART.LAT, Math.min(RADAR_DART.LAT, v));
        m.recta = true; m.kx = tope((plane.x - m.x) / falta); m.ky = tope((plane.y - m.y) / falta);
      }
    }
    // (`ox`/`oy`: el error de punteria del montaje del buque — systems/artilleria.js. Sin el, el guiado
    // se comia la dispersion y toda trazadora iba al centro del avion)
    if (m.recta) { m.x += m.kx * dt; m.y += m.ky * dt; }   // (la trazadora de la fragata grande: derecho a donde estabas, systems/fragata.js)
    else if (m.sinBlanco) { m.x += m.kx * dt; if (m.cae) m.y = Math.max(-2, m.y - m.cae * dt); }   // (te perdio con la poscombustion o el chaff: sigue derecho, abriendose)
    else {
    // (`lat`, 12/12: el misil de las ISLAS entra al carril corrido de costado —en la linea del que lo tiro— y con los 20
    // m/s del pasillo pasaba a 200-500 m de vos: "los sea darts en islas no estan llegando ni cerca de la ubicacion de mi
    // avion". teatro.js le da el de costado que su linea pide)
    const lat = m.lat || 20;
    m.x += Math.max(-lat, Math.min(lat, (plane.x + (m.ox || 0) - m.x) * 2.4 * trk)) * dt;
    // (`sube`, 4/12: el misil de un buque o de una pieza de las ISLAS — teatro.js — trepa mas: con 14 m/s, volando a 100 m
    // nunca llegaba a tu altura y no pegaba nunca)
    const vyM = m.sube || 14;
    m.y += Math.max(-vyM, Math.min(vyM, (plane.y + (m.oy || 0) - m.y) * 2.0 * trk)) * dt;
    }
    }
    if (!m.done && m.z <= PZ + 1.2) {
      m.done = true;
      if (!m.sinBlanco && Math.abs(plane.x - m.x) < (mvTight(run.mv) ? 1.6 : 3) && Math.abs(plane.y - m.y) < (mvTight(run.mv) ? 1.2 : 2.2)) {
        // TE PEGO. Con el modelo de vida por integridad puede que lo aguantes — pero aguantarlo
        // NO es esquivarlo: el `continue` es lo que impide que el impacto te pague los 75 puntos
        // y el cartel de ESQUIVASTE, que estaban abajo porque antes no habia forma de sobrevivir.
        const c = m.tracer ? 'death_gunfire' : m.tipo === 'wolf' ? (m.def === 'cat' ? 'death_seacat' : 'death_seawolf') : m.tipo === 'dart' ? 'death_seadart' : 'death_missile';
        m.pego = true;
        run.armaMuerte = m.tracer ? (m.arma || null) : null;   // (17/12: la caja de la muerte nombra la pieza del buque que tiro)
        if (dmg.takeHit(c)) return { death: c };
        continue;
      }
      // SIN CARTEL (12/9): el misil que pasa de largo ya se ve y se escucha pasar; la palabra
      // ESQUIVADO encima tapaba justo la zona por donde venia. Los 75 puntos siguen estando.
      run.score += 75; stats.dodges++; boom(0.06, true);
      // EL QUE PASO DE LARGO BAJO CAE AL AGUA (2/10: "que las municiones caigan en el agua y
      // salpiquen"): se clava CORTO, delante tuyo (detras, la camara lo pasaria en una decima y no se
      // veria). Ya esta resuelto, asi que es puro decorado; el que pasa alto sigue de largo.
      if (m.y < PIQUE.BAJO) {
        piqueMunicion(m.x + (m.vx || 0) * 0.04 + (Math.random() - 0.5) * 3, piqueAdelante(),
          m.tracer ? 'trazadora' : 'misil');
        m.z = 0;
        continue;
      }
    }
    if (Math.random() < 0.6) {
      const s = proj(m.x, m.y, m.z + 2);
      parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 0.45, c: P.dim, r: Math.max(1, s.k * 0.3) });
    }
  }
  // LOS SEA DART DEL RADAR QUE NO PEGARON (5/12): cada uno que se va sin tocarte —pasado de largo, perdido por la
  // poscombustion o comido por un señuelo— cuenta para la proxima alarma del radar (run.dartsEsq, systems/estrellas.js)
  for (const m of missiles) if (m.radar && !m.pego && !m.contado && m.z <= 2) { m.contado = true; run.dartsEsq = (run.dartsEsq || 0) + 1; }
  prune(missiles, m => m.z > 2);

  // balas
  for (const b of bullets) {
    const z0 = b.z;
    b.z += (b.vel || 300) * dt * (run.balaRel || 1);   // (el cañon del Hercules tira mas lento: `vel`)
    if (b.path) {
      // balistica recta (mira con mouse): interpola desde el AVION hacia el punto apuntado
      // en funcion del avance en z; pasa exacto por la mira a z=110 y sigue derecho
      // (`zt`: contra el buque la bala converge en la pieza apuntada, no a 110 — flight.js)
      const f = (b.z - b.z0) / ((b.zt || 110) - b.z0);
      b.x = b.x0 + (b.tx - b.x0) * f;
      const yLibre = b.y0 + (b.ty - b.y0) * f;
      b.y = Math.max(0, yLibre);
      // CONTRA LA OLA (24/12, el autor: "los disparos sobre las olas no hacen efecto de agua de disparo pegando con ola"): el tiro solo miraba el
      // nivel del mar y la cruzaba como si no estuviera. Ahora revienta en la cara, donde entra, y desde ahi no se dibuja mas (`enOla`: game.js
      // pintarBala). Lo que pega no cambia: lo que esta detras de la ola recibe el tiro como siempre
      if (!b.hunde && !b.enOla) for (const o of obstacles) {
        if (o.type !== 'ola' || !(o.h > 0)) continue;
        const rel = z => (z - b.z0) / ((b.zt || 110) - b.z0), zi = entraEnOla(o, z0, b.z, z => b.x0 + (b.tx - b.x0) * rel(z), z => b.y0 + (b.ty - b.y0) * rel(z), run.dist, run.t, climaDe(cfg));
        if (zi < 0) continue;
        const f = rel(zi), mia = b.lado !== undefined && rasante.active();
        b.enOla = true; piqueMunicion(b.x0 + (b.tx - b.x0) * f, zi, mia ? 'balaRas' : 'bala', { ola: o, y: Math.max(PIQUE.Y, b.y0 + (b.ty - b.y0) * f) });
        if (b.lado !== undefined && tiroALaOla(o, b.x0 + (b.tx - b.x0) * f, run.t, b.dano || 1)) {   // LA BRECHA (core/brecha.js)
          for (let i = -2; i <= 2; i++) piqueMunicion((o.x || 0) + o.brA + i * 2.4, zi, 'balaRas', { ola: o, y: Math.max(PIQUE.Y, o.h * (0.9 - 0.15 * Math.abs(i))) });
          if (!sfxOne('waterNear')) boom(0.1);
        }
        if (mia) balaAlAgua(zi);
        break;
      }
      // …Y CONTRA LA TIERRA (24/12: "contra todo lo que sea tierra o montaña"): la isla, la loma, la ladera, la barrera y el peñasco (en LAS ISLAS, con
      // el relieve del mapa: systems/islas/islas.js `balasAlSuelo`)
      if (!b.hunde && !b.enOla && !geoExterna.on) {
        const den = (b.zt || 110) - b.z0;
        for (let z = z0; z < b.z && !b.enOla; ) {
          z = Math.min(b.z, z + 1.5);
          const f = (z - b.z0) / den, x = b.x0 + (b.tx - b.x0) * f, y = b.y0 + (b.ty - b.y0) * f; let g = sueloDelTiro(x, y, run.dist + z);
          if (!g) for (const o of obstacles) if (o.type === 'cliff' && o.z <= z && o.z > z - 1.5 && Math.abs(x - o.x) < o.hw && y < (o.gy || 0) + o.h) { g = { y, suelo: 'arena' }; break; }
          if (!g) continue;
          b.enOla = true;   // (ya pego: no se dibuja mas)
          if (g.suelo === 'metal') { if (upgrade('fuego')) impacta(x, y, z - 0.5, 'hierro', b.dano || 1); else chispazo(x, y, z - 0.5, 'metal'); } else piqueMunicion(x, z - 0.5, b.lado !== undefined && rasante.active() ? 'balaRas' : 'bala', { y: g.y, suelo: g.suelo });
        }
      }
      // LA BALA QUE DA EN EL AGUA SALPICA (2/10) y se hunde unos metros mas alla — esos metros dejan
      // que todavia le pegue a lo que esta justo en la linea de flotacion
      // (en tierra, el suelo es la loma de ese punto, no el nivel del mar)
      if (!b.hunde && yLibre <= (yLibre < PIQUE.Y + 2.5 && esTierraEn(b.x, run.dist + b.z) ? alturaSuelo(b.x, run.dist + b.z) + 0.2 : PIQUE.Y)) {
        // (18/12, el autor via DEMO) CON EL PODER RASANTE, TUS BALAS (`lado`: las del avion, flight.js) levantan un pique
        // mas grande y suenan al dar en el agua (systems/audio.js balaAlAgua, con tope)
        const tuyaRas = b.lado !== undefined && rasante.active();
        b.hunde = b.z + PIQUE.BALA_SIGUE; if (!b.enOla && !geoExterna.on) piqueMunicion(b.x, b.z, tuyaRas ? 'balaRas' : 'bala');
        if (!b.enOla && !geoExterna.on && tuyaRas && !esTierraEn(b.x, run.dist + b.z)) balaAlAgua(b.z);
      }
      b.yLibre = yLibre;
      if (b.hunde && b.z > b.hunde && !(geoExterna.on && !b.enOla)) { b.z = 999; continue; }   // (en LAS ISLAS sigue hasta el suelo de verdad: el valle esta mas abajo)
    } else if (b.ty !== undefined) b.y += (b.ty - b.y) * Math.min(1, dt * 14);
    // LA BANDADA BALEADA (23/11, el autor: "si les disparo a los pajaros, algunos se deberian morir y el resto dispersar y
    // volar para cualquier lado"): uno o dos caen, los demas salen cada uno para su lado (render/world.js los dibuja)
    for (const o of obstacles) {
      if (o.type !== 'birds' || o.adorno || o.disp || o.done || o.z < z0 - 2 || o.z > b.z + 2) continue;
      if (Math.abs(b.x - o.x) < 4.5 && Math.abs(b.y - o.y) < 2.6) {
        const muertos = 1 + (Math.random() < 0.45 ? 1 : 0);
        o.disp = { t0: run.t, aves: Array.from({ length: 6 }, () => ({ muere: false, dx: (Math.random() - 0.5) * 2, dy: Math.random() * 1.6 - 0.4, gira: (Math.random() - 0.5) * 9 })) };
        for (let k = 0; k < muertos; k++) o.disp.aves[(Math.random() * 6) | 0].muere = true;
        b.z = 999; stats.hits++;
        beep(900, 0.04, 'square', 0.03);
        break;
      }
    }
    if (b.z >= 999) continue;
    for (const o of obstacles) {
      if (o.hp === undefined) continue;
      if (o.z < z0 - 2 || o.z > b.z + 2) continue;
      const oy = o.y, air = o.type === 'helo' || o.type === 'jet';
      if (Math.abs(b.x - o.x) < (air ? 5.6 : 3) && Math.abs(b.y - oy) < (air ? 3 : 2.4)) {
        o.hp -= b.dano || 1; o.hitT = run.t; impacta(b.x, b.y, o.z - 0.5, 'metal', b.dano || 1); b.z = 999; stats.hits++;   // hitT: lo lee el fogonazo del render
        if (o.hp <= 0) {
          const pts = o.type === 'helo' ? 300 : o.type === 'jet' ? 250
            : o.type === 'aa' || o.type === 'aatruck' ? 350 : o.type === 'manpad' ? 220 : o.type === 'radar' ? 300
            : o.type === 'tower' ? 300 : o.type === 'depot' ? 280 : o.type === 'flag' ? 120
            : o.type === 'bldg' ? 300 : o.type === 'lcu' ? 250 : 150;   // el AA es el blanco prioritario
          run.score += pts; stats.air++; if (o.type === 'jet') stats.harriers++;
          sfxEn(air ? 'exMedium' : 'exXsmall', o.z);   // aeronaves: medium · blancos chicos: xsmall (cerca suena cerca)
          const s = proj(o.x, oy, o.z); popup(s.x, s.y - 8, '+' + pts);
          // D2: muere con SU receta. La bala ademas EMPUJA — poquito, pero hacia adelante: el
          // escombro sale para el lado del que disparo, que es de donde vino la energia.
          morir(o, { vz: 34 }, 0, 'canon');
          // (14/12) el globo meteorologico reventado deja la caja cayendo: sigue en el mundo hasta que toca el agua
          if (o.type === 'radiosonda') { o.reventada = true; o.done = true; } else
          o.z = -99; o.done = true;   // done=true: evita que el obstáculo muerto dispare la colisión del avión
        } else { beep(300, 0.05, 'triangle', 0.04); }
        break;
      }
    }
    if (b.z >= 999) continue;
    // EL BUQUE DE LA SUELTA (PLAN_DEFENSAS_BUQUE): la bala que cruza el casco le pega a un sistema —su
    // armamento real— o rebota en la chapa. `run.calibre`: 20 o 30 mm, segun el avion.
    // (18/12: `danoBuque` — sin el daño del arma, que contra el buque ya lo pone el calibre)
    // ('visto', 23/12: el buque ya hundido — se ve, y no suma a la precision, como cuando seguia de largo)
    { const r = blancoSys.balaBuque(b, z0, (b.danoBuque || b.dano || 1) * (run.calibre || 1)); if (r) { b.z = 999; if (r !== 'visto') stats.hits++; continue; } }
    for (const m of missiles) {
      // DE FRENTE SE CRUZAN EN EL MISMO CUADRO (26/11, el autor: "le estoy disparando al que viene de frente, deberian
      // llegar primero mis balas y explotarlo lejos"): el misil ya avanzo hacia vos este cuadro, asi que el tramo que
      // barrio la bala se estira lo que el misil se acerco
      const acerca = m.modo === 'frente' ? (run.spd + AIM9.FRENTE_V) * dt : 0;
      if (m.z < z0 - 2 || m.z > b.z + 2 + acerca) continue;
      if (Math.abs(b.x - m.x) < 2.6 && Math.abs(b.y - m.y) < 2.2) {
        // (en el tutorial, voltearlo cuenta como sacartelo de encima: systems/tutorial.js `misil`)
        if (m.practica && m.modo) { run.misEsq = run.misEsq || {}; run.misEsq[m.modo] = (run.misEsq[m.modo] || 0) + 1; }
        b.z = 999; run.score += 400; stats.hits++; stats.air++;
        const s = proj(m.x, m.y, m.z); popup(s.x, s.y - 8, '+400', P.warn);
        explodeAt(m.x, m.y, m.z, true);
        m.z = -99; m.done = true;   // done=true: evita que el misil enemigo derribado dispare la muerte del avión
        break;
      }
    }
    if (b.z >= 999) continue;
    // ametralla soldados en tierra: bala baja y alineada (por eso hay que estar de frente y a distancia)
    if ((cfg.terrain === 'land' || cfg.terrain === 'coast') && b.y < 4) {
      for (const sd of soldiers) {
        if (sd.dead || sd.z < z0 - 2 || sd.z > b.z + 2) continue;
        if (Math.abs(b.x - sd.x) < 2.6) {
          sd.dead = true; b.z = 999;
          const pts = Math.round(60 * (run.multShow >= 5 ? 2 : 1));
          run.score += pts; stats.hits++; stats.soldiers++; const s = proj(sd.x, 0, sd.z); popup(s.x, s.y - 8, '+' + pts, P.foam);
          bloodBurst(s.x, s.y, 8);
          beep(240, 0.05, 'square', 0.04); break;
        }
      }
    }
  }
  prune(bullets, b => b.z < balaTope());   // 240; con el buque a tiro, hasta su casco (core/blanco.js)

  stepBombas(dt);
  return false;
}

/** UN TANQUE SOLTADO LE PEGA AL ENEMIGO `o` (PLAN_NAFTA_ALCANCE N6). La regla de cuanto hace vive
 *  en core/nafta.js (`golpeTanque`); aca se aplica: puntos, muerte o daño, y la onda de la nafta
 *  encendida sobre los vecinos si el lleno le pego a algo explosivo. */
function pegaTanque(pm, o) {
  const g = golpeTanque(pm.tanque, o.type, o.hp);
  const s = proj(o.x, o.y, o.z);
  if (g.mata) {
    const pts = (o.type === 'helo' ? 300 : o.type === 'jet' ? 250 : 150) + 100;
    run.score += pts; stats.air++; if (o.type === 'jet') stats.harriers++;
    popup(s.x, s.y - 8, '+' + pts, P.accent);
    morir(o, { vz: 60, vy: 6 }, 0, 'misil');
    o.z = -99; o.done = true; o.hp = 0;
  } else {
    o.hp -= g.dano; o.hitT = run.t;                         // (hitT: el fogonazo y la barra de vida del render)
    explodeAt(o.x, o.y, o.z, false, true, true);           // el golpe seco: chispas, sin bola
    // (27/11, el autor: "TOCADO quitar"): el golpe ya se ve en las chispas y se oye
    beep(300, 0.06, 'square', 0.05, -120);
  }
  if (pm.tanque === 'lleno') { explodeAt(o.x, o.y, o.z, true); run.shake = Math.min(6, run.shake + 1.6); }
  if (!g.explota) return;
  // LA ONDA: la nafta encendida alcanza a lo que este cerca, y a eso lo mata sin mas.
  boom(0.12);
  for (const v of obstacles) {
    if (v === o || v.done || v.hp === undefined) continue;
    if (Math.abs(v.x - o.x) > TQ_ONDA_X || Math.abs(v.z - o.z) > TQ_ONDA_Z) continue;
    const sv = proj(v.x, v.y, v.z);
    run.score += 150; popup(sv.x, sv.y - 8, '+150', P.warn);
    morir(v, { vz: 40, vy: 8 }, 1, 'misil');
    v.z = -99; v.done = true; v.hp = 0;
  }
}

/** CONTACTO PERDIDO (16/12, RAS_LIBRE.SIGILO): al entrar a la corrida, TODOS los misiles guiados que vienen te pierden —lo mismo
 *  que la tirada del turbo de arriba, sin tirada—. Devuelve cuantos perdieron la guia. */
export function perderGuia() {
  let n = 0;
  for (const m of missiles) {
    if (m.done || m.cebo || m.senuelo || m.sinBlanco || m.tracer || m.tipo === 'aden') continue;
    if (m.tipo === 'aim9') { if (perderPorTurbo(m)) { m.turboPierde = true; n++; } continue; }
    if (m.z <= PZ) continue;
    m.sinBlanco = true; m.sinGuia = true;
    m.kx = (m.x >= plane.x ? 1 : -1) * RAS_LIBRE.SIGILO.KICK;
    m.vx = (m.vx || 0) + m.kx; n++;
  }
  return n;
}

/** LAS BOMBAS (Y EL EXOCET) DEL JUGADOR, un cuadro. En vuelo, sin nada mas. `post` = { v, adv }: el que la solto YA MURIO (25/12, el autor: "si la bomba la
 *  lanzo y en el proceso de que esta cayendo me muero, no me informan si pego… pareciera que se borra completamente la bomba"): sigue con la velocidad del
 *  avion que la solto (`v`), haga lo que haga la camara, que en este cuadro avanzo `adv`. Lo llama game.js `pasoBombaPostuma`. */
export function stepBombas(dt, post = null) {
  const V = post ? post.v : run.spd, sigue = post ? post.v : 0;
  // EL EXOCET: CAE este rato antes de prender el motor, despues acelera (ACEL, u/s²) hasta REL por encima
  // de tu velocidad, a RAS de altura; el humo dura HUMO_T
  const EXOCET = { CAE: 0.45, ACEL: 260, REL: 170, REL_GUIA: 650, RAS: 2.0, HUMO_T: 0.9 };
  const EXOCET_PISO = 1.5;   // (5/12) lo mas bajo que va sobre el mar: arriba del 1.0 en que revienta lo que cae
  // MISILES DEL JUGADOR — viajan hacia el horizonte y destruyen blancos aéreos.
  // IMPORTANTE: nunca se chequean contra el hitbox del avión (no pueden causar la muerte del jugador).
  for (const pm of pmissiles) {
    if (post) pm.z -= post.adv;   // (lo que avanzo la camara: de ahi en mas, todo contra el mundo)
    const z0 = pm.z;
    // TIRO OBLICUO. `pm.vz` es la velocidad de la bomba EN EL MUNDO; el mundo viene hacia la camara
    // a `run.spd`, asi que lo que avanza en pantalla es la DIFERENCIA. Sostener la velocidad la deja
    // cayendo debajo tuyo (lo que hace una bomba de verdad); frenar la dispara para adelante.
    // El techo existe porque frenar de 490 a 62 la mandaria mas alla de donde nace el mundo.
    // EL TECHO SE MUEVE CON EL ENVION DE LA HOLGURA (`pm.extra`, solo en la suelta sobre el buque).
    // Sin esto el integrador le recorta justo lo que la holgura le dio y la bomba se queda corta —
    // y la luz verde, que se calcula con el mismo techo corrido en core/blanco.js, mentiria.
    pm.t = (pm.t || 0) + dt;
    if (pm.exocet && pm.t > EXOCET.CAE) {
      // EL EXOCET CON EL MOTOR PRENDIDO (14/10): acelera, baja a rozar el agua (EXOCET.RAS) y va DERECHO
      // a la linea en que lo soltaste — sin guiado lateral: se apunta con el avion. Sin el techo de
      // la bomba: un misil no se queda atras.
      pm.motor = true;
      // (el GUIADO de EL SHEFFIELD sale con el buque todavia lejos —hasta 4 km de pasillo—: va mucho mas rapido, o tardaba 14 s)
      pm.vz = pm.rel != null ? V + pm.rel   // (la ITB, 20/12: la velocidad se la regula game.js itbLanza para pegarle a la vista)
        : pm.guia ? Math.min(V + EXOCET.REL_GUIA, pm.vz + EXOCET.ACEL * 3 * dt) : Math.min(V + EXOCET.REL, pm.vz + EXOCET.ACEL * dt);
      pm.vy += ((EXOCET.RAS - pm.y) * 3 - pm.vy) * Math.min(1, dt * 4); pm.y += pm.vy * dt;
      // (el DIRECTO del CICLO sale de cualquier altura: al bajar a rozar el agua se pasaba de largo y la tocaba — medido desde 25 m)
      if (pm.directo && pm.y < EXOCET.RAS) { pm.y = EXOCET.RAS; pm.vy = Math.max(0, pm.vy); }
      pm.z += (pm.vz - V + sigue) * dt;
      // GUIADO (EL SHEFFIELD, 26/11, el autor: "se lanza solo si la secuencia es correcta y despues apunta solo"): el que
      // sale del Pulso va al centro del casco; el de la suelta comun sigue derecho a la linea en que lo soltaste
      // (la ITB, 20/12: mientras te pasa sigue derecho a tu costado; recien adelante tuyo dobla al casco)
      if (pm.guia && !(pm.itb && pm.z < PZ + 30)) { pm.vx = 0; pm.x += (BL.X - pm.x) * Math.min(1, dt * 2.5); }
      pm.humoT = (pm.humoT || 0) + dt;
      if (pm.humoT > 0.04) { pm.humoT = 0; (pm.humo = pm.humo || []).push({ x: pm.x, y: pm.y, wz: run.dist + pm.z, t: 0 }); }
    } else {
      const rel = Math.min(BOMBA_REL_MAX + (pm.extra || 0), pm.vz - V);
      pm.z += (rel + sigue) * dt;
      pm.vy -= BOMBA_G * (pm.g || 1) * Math.min(1, pm.t / BOMBA_PLANEO) * dt; pm.y += pm.vy * dt;                              // la caida (el planeo: la gravedad entra de a poco)
    }
    if (pm.humo) { for (const h of pm.humo) h.t += dt; while (pm.humo.length && pm.humo[0].t > EXOCET.HUMO_T) pm.humo.shift(); }
    pm.x += (pm.vx || 0) * dt;                                                // la deriva heredada
    // impacto con obstáculos aéreos (hitbox amplio, one-shot)
    // (el Exocet DIRECTO del CICLO, 3/12, el autor: "sin pegarle a ningun obstaculo directo al buque", no se cruza con nada)
    if (!pm.directo) for (const o of obstacles) {
      if (o.hp === undefined || o.z < z0 - 4 || o.z > pm.z + 4) continue;
      // LO ALTO SE PEGA A CUALQUIER ALTURA: la torre no tiene `y` (se para en el suelo con su `h`),
      // y con `pm.y - undefined` la bomba la atravesaba siempre. El centro es su mitad, y el alto
      // que cuenta es el suyo si pasa de los 5 de siempre.
      const oy = o.y != null ? o.y : (o.h || 0) / 2;
      if (Math.abs(pm.x - o.x) < 8 && Math.abs(pm.y - oy) < Math.max(5, (o.h || 0) / 2)) {
        // UN TANQUE SOLTADO (PLAN_NAFTA_ALCANCE N6) no es una bomba: lleno mata y, contra algo
        // explosivo, enciende a los vecinos; vacio voltea lo que vuela y a lo demas lo deja tocado.
        if (pm.tanque) { pegaTanque(pm, o); pm.z = 9999; break; }
        const pts = (o.type === 'helo' ? 300 : o.type === 'jet' ? 250 : 150) + 100;   // +bonus por misil
        run.score += pts; stats.air++; if (o.type === 'jet') stats.harriers++;
        const s = proj(o.x, o.y, o.z); popup(s.x, s.y - 8, '+' + pts, P.accent);
        morir(o, { vz: 60, vy: 6 }, 0, 'misil');   // el misil irradia mas que la bala

        o.z = -99; o.done = true; o.hp = 0;                 // done=true: no puede chocar al avión luego
        pm.z = 9999; break;
      }
    }
    if (pm.z >= 9999) continue;
    // (LA BOMBA YA NO INTERCEPTA MISILES ENEMIGOS. Era la regla de cuando aca viajaban los MISILES
    // del jugador: un hitbox de 6 x 4 que derribaba lo que se le cruzara, +400. Desde la suelta
    // (20/9) aca solo hay bombas y tanques, y la regla se habia quedado — y el misil que viene hacia
    // vos converge justo donde se descuelga la bomba: la del BUQUE se gastaba contra un Sea Cat a
    // doscientos metros del casco, +400 y la pasada errada. El autor, 30/9: "lance la bomba, pego, me
    // dio 400 de puntos pero no pude pasar a traves ganando". Una bomba que cae no caza nada: lo
    // cruza. A los misiles se los baja a tiros (las balas, mas arriba).)
    // EL BUQUE DE LA SUELTA (systems/blanco.js): si la bomba cruzo el casco este cuadro, el sistema
    // la juzga —armada, dormida, larga— y la da por terminada. Sin buque en el pasillo no hace nada.
    if (blancoSys.golpe(pm, z0)) { pm.pego = true; pm.z = 9999; continue; }
    // CONTRA LA SUPERFICIE, sea la que sea. Antes esto estaba gateado a tierra y la bomba soltada
    // sobre el mar simplemente se hundia sin pasar nada: el `prune` de abajo se la comia en y < -3.
    // Con el tiro oblicuo eso se volvio inaceptable — la suelta es AHORA el gesto central del arma,
    // y un gesto sin respuesta no se puede aprender. Sobre agua no hay a quien matar (la siembra
    // de mar no pone nada con `hp` a ras: el mastil va sin `hpOf`, y los soldados solo nacen en
    // tierra), asi que el agua no paga puntos: da la columna, y con eso alcanza para leer si te
    // pasaste o te quedaste corto.
    {
      // el agua dibujada promedia ~1.1 de altura; la tierra, 0.3. Detonar contra el numero de cada
      // una es lo que evita que la bomba reviente un palmo abajo de la superficie que se ve.
      const enTierra = geoPorPunto() ? esTierraEn(pm.x, run.dist + pm.z) : (cfg.terrain === 'land' || cfg.terrain === 'coast');
      // CON GEOGRAFIA EL SUELO TIENE ALTURA (PLAN_GEOGRAFIA G4/G5): una isla, las lomas de un tramo,
      // la explanada de una estructura. Sin esto la bomba atravesaba la isla y detonaba a 0,3 del
      // mar, adentro de la tierra. Sin geografia, el 0 de siempre (lo que `feel` custodia).
      const gy = enTierra && geoActiva() ? alturaSuelo(pm.x, run.dist + pm.z) : 0;
      // EL EXOCET NO SE MOJA (5/12, el autor: "el exocet chocó contra el agua… debe ser indestructible y RASANTE marcar el
      // agua, así se mantiene si yo no lo estoy jugando"): sobre el mar nunca revienta — en la caida de la panza y al bajar
      // a rozar se pasaba de largo y tocaba el agua (el 1.0 de abajo). Se apoya en EXOCET_PISO y sigue; el rocio lo dibuja
      // game.js. Contra la tierra sigue reventando
      if (pm.exocet && !enTierra && pm.y < EXOCET_PISO) { pm.y = EXOCET_PISO; if (pm.vy < 0) pm.vy = 0; }
      // (LA ITB, 13/12: el Exocet de tierra vuela de costado, a veces sobre la costa — no revienta contra nada: va al casco)
      if (pm.itb) { if (pm.y < gy + EXOCET_PISO) { pm.y = gy + EXOCET_PISO; if (pm.vy < 0) pm.vy = 0; } continue; }
      // (25/12: EN LAS ISLAS el piso es el del mapa debajo de la BOMBA, no el de donde la soltaste: `pm.piso`, systems/islas/objetivo.js `paso`)
      let detonate = pm.y <= (pm.piso ?? (enTierra ? gy + 0.3 : 1.0));
      if (!detonate) for (const sd of soldiers) { if (!sd.dead && Math.abs(sd.z - pm.z) < 6 && Math.abs(sd.x - pm.x) < 4) { detonate = true; break; } }
      // EL TANQUE VACIO CONTRA LA SUPERFICIE no revienta: salpica y se hunde. El lleno si — es nafta
      // encendida — y hace lo de la bomba de abajo (columna, soldados), que es lo que se ve.
      if (detonate && pm.tanque === 'vacio') {
        columnaBomba(pm.x, enTierra ? gy : 1, pm.z, !enTierra);
        beep(160, 0.08, 'square', 0.04, 60);
        pm.z = 9999; continue;
      }
      if (detonate) {
        blancoSys.corta(pm, enTierra);   // si habia buque adelante: se quedo corta; si ya lo paso, donde cayo
        const yS = pm.piso ?? (enTierra ? gy : 1);   // (en las islas, a la altura del agua del mapa)
        explodeAt(pm.x, yS, pm.z, true); run.shake = Math.min(6, run.shake + 1.6);
        columnaBomba(pm.x, yS, pm.z, pm.piso !== undefined || !enTierra);   // lo que levanta: agua o tierra
        let hit = 0;
        for (const sd of soldiers) {
          if (!sd.dead && Math.abs(sd.z - pm.z) < 11 && Math.abs(sd.x - pm.x) < 10) {
            sd.dead = true; hit++;
            const ss = proj(sd.x, 0, sd.z); bloodBurst(ss.x, ss.y, 7);
          }
        }
        if (hit) { const pts = hit * 130; run.score += pts; stats.soldiers += hit; const s = proj(pm.x, 0, pm.z); popup(s.x, s.y - 10, '+' + pts, P.warn); }
        // LA BOMBA ROMPE LO QUE TIENE CERCA (pedido del autor 30/9: "falta agregar explosion de cosas
        // destructibles"). Antes solo mataba soldados: un deposito a dos metros del cráter quedaba
        // entero. Ahora todo lo destructible dentro de su radio (data/bombas.js, `radio`) revienta
        // con su muerte de siempre —bola, humo, restos, cadena— y queda atravesable como cualquier
        // cosa destruida. Y la bomba deja SU zona: soltada muy cerca, te comes tu propia explosion.
        const bi = bombaInfo(blancoSys.estado().bomba), sy = enTierra ? gy : 1;
        for (const o of obstacles) {
          if (o.done || o.hp === undefined || o.hp <= 0) continue;
          if (Math.abs(o.x - pm.x) > bi.radio || Math.abs(o.z - pm.z) > bi.radio) continue;
          const oy = o.y != null ? o.y : (o.h || 0) / 2;
          if (oy - (o.h || 0) / 2 > sy + bi.radio) continue;          // lo que vuela alto no lo toca
          const pts = 150;
          run.score += pts; stats.air++; if (o.type === 'jet') stats.harriers++;
          const s = proj(o.x, oy, o.z); popup(s.x, s.y - 8, '+' + pts, P.accent);
          morir(o, { vz: 20, vy: 10 }, 0, 'misil');
          o.z = -99; o.done = true; o.hp = 0;
        }
        if (!pm.tanque) estallido(pm.x, sy, pm.z, bi.onda);
        pm.z = 9999;
      }
    }
  }
  // (ver pegaTanque, abajo)
  // el corte sube de 240 a SPAWN_Z: con el tiro oblicuo la bomba puede adelantarse de verdad, y
  // 240 la borraba en pleno vuelo. Mas alla de donde nace el mundo no tiene sentido seguirla.
  // (el Exocet GUIADO sale con el buque todavia lejos, mas alla de SPAWN_Z: vive hasta pegarle — EL SHEFFIELD, 26/11)
  // (24/12: CON EL BUQUE ADELANTE, la bomba vive hasta el casco. Soltada de lejos pasaba SPAWN_Z en el aire y se borraba antes de tocar el agua:
  // ni columna ni cartel, y errar por apurado no se explicaba)
  // (25/12: …Y EN LAS ISLAS vive hasta el suelo del mapa, que puede estar mas abajo que el de la suelta. 9999 = ya reventó)
  prune(pmissiles, pm => pm.piso !== undefined ? pm.z < 9000 && pm.y > -3000 : (pm.z < SPAWN_Z || (blancoSys.estado().on && !pm.tanque && pm.z < blancoSys.estado().z) || ((pm.guia || pm.lejos) && pm.z < 9000)) && pm.y > -3);
}

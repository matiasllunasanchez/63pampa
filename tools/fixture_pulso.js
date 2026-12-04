// FIXTURE DE ACEPTACION de EL PULSO (docs/sistemas/PLAN_EL_PULSO.md §5), corrido en el juego.
//   npm run pulso                    ·  PULSO_SHOTS=/tmp/x npm run pulso   (deja capturas)
//
// El criterio de cierre de Q2, literal: «perfecta gana; 1 error en facil perdona; 3 fallos =
// derrota de siempre». Eso es lo que se mide aca, mas la escalada y la eleccion de blanco.
//
// POR QUE NO ES UN UNIT TEST: las cuentas puras (margen, largo, pool) SI estan en `npm run unit`
// (core/pulso.js). Lo que esto prueba es otra cosa — que la prueba entera FUNCIONA adentro del
// juego: que el toque entra, que el reloj corre en tiempo de pared con el mundo casi detenido, y
// que los tres fallos desembocan donde tienen que desembocar.
//
// SE TECLEA POR SONDA (__qtap) y no con teclas reales a proposito: el fixture no puede depender
// del foco del teclado, y los margenes son de decimas — un evento perdido seria un falso fallo.
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('mute-audio');   // las herramientas corren SIN SONIDO (autor, 19/11)
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
const OUT = process.env.PULSO_SHOTS || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let win, fails = 0;
const bad = m => { console.error('   ✗ ' + m); fails++; };
const ok = m => console.log('   ✓ ' + m);
const js = s => win.webContents.executeJavaScript(s);
const Q = async () => JSON.parse(await js('String(window.__qdbg && window.__qdbg())') || 'null');
async function shot(n) {
  if (!OUT) return;
  fs.writeFileSync(path.join(OUT, n + '.png'), (await win.webContents.capturePage()).toPNG());
}

/** Re-entra a la prueba con una configuracion dada (nivel, campaña, libreta). */
const cfg = o => js(`String(window.__qcfg(${JSON.stringify(o)}))`).then(s => JSON.parse(s));
const tap = t => js(`window.__qtap(${JSON.stringify(t)})`);

/** UN TOKEN GARANTIZADO DISTINTO del que la prueba espera. Antes se usaba 'R' fijo, apostando a
 *  que nunca fuera el esperado — y 'R' SI aparece en la secuencia (el tirabuzon, `dRR`), asi que
 *  el "error" podia ser un acierto y la seccion medir cualquier cosa. */
const otroQue = e => ['l', 'r', 'u', 'd', 'Z'].find(k => k !== e);

/** Teclea la secuencia ENTERA leyendo lo esperado de la sonda.
 *  `err` inyecta UN token equivocado antes del primer acierto.
 *
 *  YA NO ELIGE ZONA (15/9): la zona se fue del juego y la prueba arranca con la secuencia puesta.
 *  Este harness tenia un parametro `zona` que buscaba el carril y tecleaba su primera tecla. */
async function tocar({ err } = {}) {
  let d;
  for (let k = 0; k < 30; k++) {
    d = await Q();
    if (!d || d.fase !== 'prueba') return d;
    const e = d.esperado;
    if (!e) return d;
    if (err) { await tap(otroQue(e)); err = false; continue; }
    await tap(e);
  }
  return await Q();
}

app.whenReady().then(async () => {
  console.log('\nFIXTURE — EL PULSO (Q0-Q2)\n');
  win = new BrowserWindow({ width: 1280, height: 760, show: false, webPreferences: { backgroundThrottling: false } });
  win.webContents.on('console-message', (e, l, m) => { if (l >= 3 && !m.includes('Security Warning')) errors.push(m.slice(0, 300)); });
  win.webContents.on('render-process-gone', (e, d) => errors.push('EL RENDERER MURIO: ' + JSON.stringify(d)));

  // ---------- 1. ENTRADA Y ELECCION DE BLANCO ----------
  console.log('1. entrada por sonda y eleccion de blanco:');
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?pulso=3');
  await sleep(2500);
  let d = await Q();
  if (!d || !d.on) { console.error('   ✗ no entro a la prueba con ?pulso=3'); app.exit(1); return; }
  d = await cfg({});   // reloj de cero: los segundos del arranque ya se habrian comido el margen
  ok(`entro a la prueba · fase ${d.fase} · nivel t01=${d.t01} · margen ${d.beatMax}s`);
  // SIN ZONA (15/9): la combinacion arranca sola. Esta seccion medía que las tres zonas se
  // ofrecieran y que cada una arrancara con una tecla distinta; esa pantalla se borro — «esos
  // buques fueron dañados donde fueron dañados, y si lo destruis, ese es el tema».
  ok(`arranca directo en la secuencia: ${d.seq}`);
  if (typeof d.esperado === 'string' && d.esperado.length === 1)
    ok(`y pide UNA tecla, la del centro de la cinta: ${d.esperado} (${d.glifo})`);
  else bad(`lo esperado no es una sola tecla: ${d.esperado}`);
  // LAS CAPTURAS, en dos pasos: primero se CUELGA el margen (sacar la foto tarda mas que la
  // ventana de la prueba) y despues se espera medio segundo — en una ventana oculta el compositor
  // devuelve el ultimo cuadro que pinto, y sin esa espera la foto sale con el cuadro anterior.
  await js('__qhold()'); await sleep(500); await shot('q2_blancos');

  // LA EQUIVALENCIA DE LA FLECHA (14/9). Con la mira en su modo normal las flechas del teclado son
  // el stick DERECHO, asi que ↑ manda 'U' donde la secuencia pide 'u'. Antes eso era un error —y
  // con UN_ERROR_PIERDE, la mision. Es EL bug que hizo que el modo no se pudiera probar.
  {
    const esp = d.esperado, otro = { u: 'U', d: 'D', l: 'L', r: 'R' }[esp];
    if (!otro) ok(`(la primera tecla es ${esp}: no tiene equivalente de flecha que probar)`);
    else {
      await tap(otro);
      const dd = await Q();
      if (dd.fase === 'prueba' && dd.ti !== d.ti) ok(`la flecha vale por la tecla: se pidio "${esp}" y "${otro}" la tomo`);
      else bad(`la flecha "${otro}" no vale por "${esp}": la fase quedo en ${dd.fase}`);
    }
  }

  // ---------- 2. LA PERFECTA GANA ----------
  console.log('\n2. la secuencia perfecta gana la mision:');
  // se RE-ENTRA antes de teclear: el margen del compas corre desde que la prueba arranca, y los
  // segundos que tardo la seccion 1 en leer las sondas ya se lo habrian comido (que es, dicho sea
  // de paso, la prueba de que el reloj corre en tiempo de pared aunque el mundo este detenido)
  await cfg({});
  // la foto de la cinta con una tecla ya acertada — que es la imagen del modo. Antes acá se
  // autopista ya elegida y el cursor a medio camino — que es la imagen del modo
  // la foto de LA CINTA, con una tecla ya acertada y el cursor a medio camino: es la imagen del modo
  {
    const dd = await Q();
    await tap(dd.esperado); await js('__qhold()'); await sleep(500); await shot('q2_cinta');
  }
  d = await tocar({});
  // (4/12, el autor: "no existe mas la cinematica POST combinacion de teclas"): la prueba salida devuelve el control en
  // el acto — sin cinematica — y la mision cierra por el embudo de siempre
  if (d && d.on && d.fase !== 'pasillo') { bad(`tecleando limpio la fase quedo en ${d.fase}`); }
  else ok(`secuencia limpia → sin cinematica (${d && d.on ? 'fase ' + d.fase : 'el pulso ya se cerro'})`);
  await shot('q2_exito');
  // la espera es GENEROSA: el premio corre en camara lenta (`ritmo`), asi que sus ~6 s de pelicula
  // son ~9 de reloj de pared. Con el margen justo, bajar el ritmo tumbaba esta seccion sola.
  for (let k = 0; k < 110 && (await Q()); k++) await sleep(150);
  const st = await js('String(window.__qdbg())');
  if (JSON.parse(st).state !== 'results') bad(`tras el exito el juego quedo en ${JSON.parse(st).state}, no en results`);
  else ok('el exito cierra la mision por el embudo de siempre (results)');

  // ---------- 3. UN ERROR Y SE ACABO (pedido del 14/9/2026) ----------
  // Reemplaza a la vieja seccion del PERDON. Desde `PULSO.UN_ERROR_PIERDE` la prueba no perdona
  // nada en ningun nivel: la tecla errada se pone ROJA, la secuencia termina ahi y la mision se
  // pierde. El perdon por nivel y los tres intentos siguen escritos detras de la perilla.
  console.log('\n3. un error y se acabo:');
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?pulso=3');
  await sleep(2500);
  d = await cfg({ t01: 0 });
  d = await tocar({ err: true });
  await shot('q2_error');
  if (d && d.fase === 'rojo') ok('un error deja la tecla en ROJO y corta la secuencia, hasta en el primer nivel');
  else bad(`tras errar una tecla la fase quedo en ${d && d.fase}`);
  // …y de ahi se cae a la derrota, sin re-encare
  let fin3 = null;
  for (let k = 0; k < 60; k++) { fin3 = JSON.parse(await js('String(window.__qdbg())')).state; if (fin3 !== 'pulso') break; await sleep(150); }
  if (fin3 === 'dead') ok('y la mision se pierde por el embudo de siempre (dead), sin re-encare');
  else bad(`tras el rojo el juego quedo en ${fin3}, no en la derrota`);

  // cuantos compases tiene la secuencia de un carril, leyendo la sonda ('bridge:lrl-dll-Z' → 3)
  const largo = seq => seq.split('-').length;

  // ---------- 4. LA ESCALADA ----------
  console.log('\n4. la escalada de la prueba:');
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?pulso=3');
  await sleep(2500);
  const bajo = await cfg({ t01: 0 });
  const alto = await cfg({ t01: 1 });
  const nb = largo(bajo.seq), na = largo(alto.seq);
  if (alto.beatMax < bajo.beatMax && na > nb)
    ok(`de la primera a la ultima: ${nb}→${na} compases y ${bajo.beatMax}→${alto.beatMax}s de margen`);
  else bad(`la prueba no escala (${nb}→${na} compases, ${bajo.beatMax}→${alto.beatMax}s)`);

  // ---------- 5. EL MARGEN, Y QUE SE AGOTE TAMBIEN PIERDE ----------
  // Antes esta seccion medía los TRES fallos y sus costos (re-encare con flak, un avion del
  // escuadron, derrota). Esa economia esta apagada por `UN_ERROR_PIERDE` y su codigo sigue
  // entero detras de la perilla; lo que rige hoy es mas corto y es lo que se mide: el margen es
  // POR TECLA, y agotarlo pierde igual que apretar la equivocada.
  console.log('\n5. el margen por tecla:');
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?pulso=3');
  await sleep(2500);
  await cfg({ t01: 1 });
  // se elige blanco y se acierta UNA tecla: el margen tiene que volver a llenarse con el acierto
  {
    const d1 = await Q();
    await tap(d1.esperado);
    const d2 = await Q();
    if (d2.beatLeft > d1.beatLeft * 0.9) ok(`el margen se renueva con cada tecla (quedaban ${d1.beatLeft}s, tras acertar ${d2.beatLeft}s)`);
    else bad(`el margen no se renovo al acertar (${d1.beatLeft}s → ${d2.beatLeft}s)`);
  }
  // y si no se toca nada, se agota y se pierde
  for (let k = 0; k < 60; k++) { d = await Q(); if (d && d.fase !== 'prueba') break; await sleep(150); }
  if (d && d.fase === 'rojo') ok('agotar el margen de una tecla la pone en rojo igual que errarla');
  else bad(`el margen no se agota solo: la fase quedo en ${d && d.fase}`);

  // ---------- 6. SIN CINEMATICA DESPUES DE LA COMBINACION (4/12) ----------
  // La cinematica del premio (pirueta, suelta, impacto, agonia) se fue del juego: lo que se mide es que, ganada la
  // prueba, el PULSO se cierre en menos de medio segundo y el director no corra nada.
  console.log('\n6. sin cinematica despues de la combinacion:');
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?pulso=3');
  await sleep(2500);
  await cfg({ t01: 0.5 });
  await tocar({});
  await sleep(500);
  {
    const s6 = JSON.parse(await js('String(window.__qdbg())'));
    const dir = JSON.parse(await js('String(window.__cdbg && window.__cdbg())') || 'null');
    if (s6.state === 'pulso') bad(`medio segundo despues de ganar sigue en el PULSO (fase ${s6.fase})`);
    else ok(`ganada la prueba, el PULSO cierra en el acto (${s6.state})`);
    if (dir && dir.id) bad(`el director esta corriendo "${dir.id}" despues de ganar`);
    else ok('el director no corre ninguna cinematica');
  }
  // y el premio cierra la mision por el embudo de siempre, con su fila en el recuento
  for (let k = 0; k < 60; k++) { const s = JSON.parse(await js('String(window.__qdbg())')); if (s.state !== 'pulso') break; await sleep(200); }
  const rec = await js('String(JSON.stringify((window.__lastRun && window.__lastRun()) || null))');
  const R = JSON.parse(rec || 'null');
  if (R && R.rows.some(r => r.k === 'res_pulso'))
    ok(`el premio entra al recuento de la mision: ${R.rows.find(r => r.k === 'res_pulso').v} puntos de ${R.total}`);
  else bad('el premio del climax no aparece en el recuento de la mision');

  // ---------- 7. INTEGRACION: EL PASILLO DESEMBOCA EN LA PRUEBA (Q4) ----------
  // El criterio de cierre de Q4 es que el climax sea DATO. La parte pura (climaxOf) esta en
  // `npm run unit`; lo que se mide aca es la otra mitad: que volando el nivel de verdad, la
  // prueba llegue SOLA al final del pasillo — sin corte, sin cambio de escena y contra el mismo
  // buque que venia creciendo en el horizonte.
  console.log('\n7. el pasillo desemboca en la prueba (Q4):');
  // `&qa` ACORTA el objetivo al 6% (el mismo flag que usa tools/smoke.js). Hace falta porque el
  // fixture no pilotea: sin nadie esquivando, el pasillo entero de una mision de verdad termina
  // con el avion contra un obstaculo antes de llegar al buque. Lo que se mide es el EMPALME —
  // que el final del pasillo entrega la prueba— y ese es igual de largo el camino que sea.
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?pulso=3&pasillo&qa');
  await sleep(2000);
  let entro = null, prevDist = -1, creciendo = false;
  for (let k = 0; k < 220; k++) {
    const s = JSON.parse(await js('String(window.__qdbg())'));
    if (s.dist !== undefined) { if (s.dist > prevDist) creciendo = true; prevDist = s.dist; }
    if (s.on) { entro = s; break; }
    await sleep(200);
  }
  if (!entro) bad('volando el pasillo, la prueba nunca arranco al llegar al buque');
  else {
    ok(`el pasillo entrega la prueba solo (llego a ${prevDist} m y entro en fase ${entro.fase})`);
    if (creciendo) ok('y llego VOLANDO: la distancia crecio durante el viaje, no se teletransporto');
    await js('__qhold()'); await sleep(500); await shot('q4_desemboca');
  }

  // ---------- 8. EL TEATRO: EL LATIDO QUE ACELERA (Q5) ----------
  // El criterio de cierre es «mirada muda: tension sin leer nada». Lo que se puede MEDIR de eso es
  // el reloj del corazon: tiene que acelerar solo con el margen yendose, y no volver a la calma
  // entre pasadas — despues de un fallo el corazon arranca mas apurado que la primera vez.
  console.log('\n8. el teatro: el corazon (Q5):');
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?pulso=3');
  await sleep(2500);
  await cfg({ t01: 0 });
  const hb0 = (await Q()).hbPer;
  await sleep(1600);                       // sin tocar nada: el margen se va consumiendo
  const hb1 = (await Q()).hbPer;
  if (hb1 < hb0) ok(`el corazon acelera con el margen que se va (${hb0}s → ${hb1}s entre latidos)`);
  else bad(`el latido no acelera (${hb0}s → ${hb1}s)`);
  // …y tras el fallo, el re-encare no devuelve la calma
  // (la parte de "no se calma entre pasadas" se fue con los tres intentos: sin re-encare no hay
  // pasada siguiente en la que el corazon pudiera arrancar acelerado. El codigo del acelerado por
  // intentos sigue en `urgencia()`, detras de la misma perilla.)
  await js('__qhold()'); await sleep(500); await shot('q5_teatro');

  console.log('\nconsola: ' + (errors.length ? errors.length + ' error(es)' : 'sin errores'));
  for (const e of errors.slice(0, 8)) console.error('   ' + e);
  console.log(fails || errors.length ? `\nFIXTURE PULSO: FALLA (${fails})\n` : '\nFIXTURE PULSO: OK\n');
  app.exit(fails || errors.length ? 1 : 0);
}).catch(e => { console.error('reventó:', e); app.exit(1); });
process.on('unhandledRejection', e => { console.error('REJECTION:', e && e.message); app.exit(1); });

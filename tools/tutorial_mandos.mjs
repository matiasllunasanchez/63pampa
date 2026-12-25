// EL TUTORIAL DICE SIEMPRE LOS BOTONES DE LA CONFIGURACION ELEGIDA (24/12, el autor: "Si cambio la configuracion del joystick, ¿el tutorial se
// mantiene con los botones viejos?" → "Y deberia" seguirla). Las cuatro etapas, con CONFIGURACION 1, 2 y PERSONALIZADA (con combinaciones).
//   node --test tools/tutorial_mandos.mjs                 (TUT_CASO=nueva|clasica|mia: vuela solo con esa)
//   TUT_DATOS=/otra/carpeta/src node --test …             los textos de OTRA copia (la prueba de vuelo es siempre la de aca)
// LOS CONTROLES VAN EN MENSAJES SEPARADOS (24/12, el autor: "ningun chat de dialogo deberia estar atado a los controles"): lo que se prueba son las
// consignas, los consejos y las laminas. Un dialogo se mira solo si TODAVIA nombra un boton: cuando entren las lineas nuevas, no queda ninguno.
// 1. LOS TEXTOS: consignas, consejos (⟦…⟧) y las laminas, PlayStation y Xbox, castellano e ingles, contra una tabla escrita aca.
// 2. EN VUELO: se aprieta LO QUE EL CARTEL MUESTRA (sus dibujos, no lo que uno sabe) y la consigna se tiene que cumplir.
// 3. Cambiar la configuracion en la PAUSA cambia lo que hay en pantalla.   4. Una accion sin boton lo dice.
import { cuadros } from './shim_dom.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const w = globalThis, cons = [console.error, console.warn, console.log]; console.error = console.warn = console.log = () => {};
await import('../src/game.js');
const { cfg, S } = await import('../src/core/state.js'), { inp, padInfo, padTexto, setMandoConf, mioTexto } = await import('../src/core/input.js'), { run } = await import('../src/core/run.js');
const { T, setLang } = await import('../src/core/i18n.js'), { mio, bMio } = await import('../src/core/mando_mio.js'), { carteles } = await import('../src/core/cartel.js');
const { txtOf } = await import('../src/core/dialogue.js'), { radio } = await import('../src/core/radioVN.js'), { control, controles } = await import('../src/render/control.js'), { usa, USO_MS } = await import('../src/core/input.js');
const tut = await import('../src/systems/tutorial.js'), { MANDO_NUEVO } = await import('../src/data/tuning.js'), { missiles, obstacles } = await import('../src/core/world.js');
const D = process.env.TUT_DATOS ? await import(pathToFileURL(process.env.TUT_DATOS + '/data/tutorial.js').href) : await import('../src/data/tutorial.js');
[console.error, console.warn, console.log] = cons;
w.__trailerInmortal = true; const skip = !MANDO_NUEVO;

// ---- LA TABLA: accion → alternativas, cada una con sus botones ('R', 'L': el stick). Escrita a mano, no sale del juego ----
const MIA = { Gun: [2], Gun2: [3], Rasante: [2], MiraB: [7], Msl: [7, 1], Secund: [10], Chapitas: [0, 3], Especial: [0], Boost: [5], Tempo: [4], Brake: [11], Mant: [13], MantBaja: [12], EyectaPrep: [15], Cambio: [14], Chancha: [6, 8] };
const FIJOS = { Gas: [['L']], Dive: [['L']], Fly: [['L']], Roll: [['R']], Tonel: [['L']], Pause: [[9]] };
const TABLA = {
  nueva: { Gun: [[0], [7]], Mant: [[12]], MantBaja: [[13]], Boost: [[4]], Tempo: [[5]], Chapitas: [[1]], Chancha: [[8]], Secund: [[11, 'R']], Rasante: [[0]], Brake: [[10]], BombaBuque: [[6, 2]], TiraB: [[6, 2]], MiraB: [[6]], suelta: [[2]] },
  clasica: { Gun: [[0], [4]], Mant: [['R', 11]], MantBaja: [['R', 11]], Boost: [[7]], Tempo: [[5]], Chapitas: [[1]], Chancha: [[15]], Secund: [[13, 'R']], Rasante: [[12], [0]], Brake: [[10]], BombaBuque: [[6, 2]], TiraB: [[2]], MiraB: [[6]], suelta: [[2]] },
  mia: { Gun: [[2], [3]], Mant: [[13]], MantBaja: [[12]], Boost: [[5]], Tempo: [[4]], Chapitas: [[0, 3]], Chancha: [[6, 8]], Secund: [[10, 'R']], Rasante: [[2]], Brake: [[11]], BombaBuque: [[7, 1]], TiraB: [[7, 1]], MiraB: [[7]], suelta: [[1]] },
};
const PS = { '✕': 0, '◯': 1, '□': 2, '△': 3, L1: 4, R1: 5, L2: 6, R2: 7 }, XB = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7 }, COM = { SELECT: 8, START: 9, L3: 10, R3: 11 }, CRUZ = { '▲': 12, '▼': 13, '◄': 14, '►': 15 };
const PADS = { ps: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', xbox: 'Xbox 360 Controller (STANDARD GAMEPAD)' };
const clave = alts => alts.map(a => [...new Set(a)].map(String).sort().join('+')).sort().join(' | ');
/** Los botones que nombra un texto. En una frase (`prosa`) la A sola no cuenta en ingles («A wave»): se busca solo despues de with / con / + */
function botones(txt, kind, prosa) {
  const out = [], nom = { ...(kind === 'ps' ? PS : XB), ...COM };
  for (const m of txt.matchAll(/(?:cruceta|d-pad) ?([▲▼◄►])|(stick izq|left stick)|(stick der|right stick)|[✕◯□△]|\b(?:[LR][123BT]|SELECT|START)\b|\b[ABXY]\b/g)) {
    if (m[1]) out.push(CRUZ[m[1]]); else if (m[2]) out.push('L'); else if (m[3]) out.push('R');
    else if (prosa && /^[ABXY]$/.test(m[0]) && !/(?:con|with|\+|mantené|hold) $/i.test(txt.slice(0, m.index))) continue;
    else { assert.ok(m[0] in nom, `«${m[0]}» no es un nombre de ${kind}: ${txt}`); out.push(nom[m[0]]); }
  }
  return out;
}
const alternativas = (txt, kind) => txt.split('·').map(t => botones(t, kind)).filter(a => a.length);

let axes, bt, pads = []; navigator.getGamepads = () => pads;
const suelta = () => { axes.fill(0); for (const b of bt) { b.pressed = false; b.value = 0; } };
const pon = (i, v) => { bt[i].pressed = !!v; bt[i].value = v ? 1 : 0; };
function conecta(kind) { axes = [0, 0, 0, 0]; bt = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })); pads = [{ index: 0, connected: true, id: PADS[kind], mapping: 'standard', axes, buttons: bt }]; padInfo.fijo = 'pad'; cuadros(3); assert.equal(padInfo.kind, kind); }
function conf(c) { bMio.reinicia(); if (c === 'mia') for (const a in MIA) mio.mapa[a] = MIA[a].slice(); mio.v++; setMandoConf(c); }
cfg.vert = 'reg';

// ---- 1. LOS TEXTOS ----
const MARCA = /⟦(\w+)⟧/g, lineas = () => Object.values(D.TUT_SCENES).flatMap(e => e.lineas.map(l => ({ id: e.id, l })));
const DE1 = { 'L2': 'MiraB', LT: 'MiraB', '{suelta}': 'suelta' };   // lo que las lineas escriben, dicho como accion
const NOMBRA = /\{suelta\}|\b(?:[LR][123]|LB|RB|LT|RT|SELECT|START)\b|[✕◯□△]|cruceta|d-pad/;
for (const c of ['nueva', 'clasica', 'mia']) for (const kind of ['ps', 'xbox']) for (const lang of ['es', 'en']) test(`textos · ${c} · ${kind} · ${lang}`, { skip }, () => {
  conecta(kind); conf(c); setLang(lang); const tabla = { ...FIJOS, ...TABLA[c] }, mal = [];
  const mira = (donde, ac, txt) => { const e = clave(tabla[ac] || []), v = clave(alternativas(txt, kind)); if (!tabla[ac]) mal.push(`${donde}: falta ${ac} en la tabla`); else if (e !== v) mal.push(`${donde} · ${ac}: dice «${txt}» (${v}), va ${e}`); };
  const ctrl = ac => ac === 'PAUSA' ? padTexto('START') : ac === 'RASANTE' ? padTexto(T('ctrlRasanteP')) : padTexto(T('ctrl' + ac + 'P'));
  const accion = k => ({ PAUSA: 'Pause', RASANTE: 'Rasante' }[k] || k);
  for (const et of D.TUTORIAL_ETAPAS) {
    for (const p of et.pasos) for (const ac of [...(p.teclas || []), ...(p.teclasReg || []), ...(p.sigue || []).flatMap(s => [...(s.teclas || []), ...(s.partes || []).map(x => x[0])])]) if (ac !== '+' && (!p.vert || p.vert.includes('reg'))) mira(`etapa ${et.etapa} ${p.dice}`, ac, ctrl(ac));
    for (const t of et.consejos[lang]) for (const m of t.matchAll(MARCA)) mira(`etapa ${et.etapa} consejo`, accion(m[1]), ctrl(m[1]));
  }
  // (`cartel: [texto, accion]`, en un paso o en un tema de la charla: el mensaje separado de la pausa y la eyeccion)
  const EYECTA = { nueva: [[12], [4, 5]], clasica: [[12], [4, 5]], mia: [[13], [4, 5]] };
  const carteles = o => !o || typeof o !== 'object' ? [] : [...(Array.isArray(o.cartel) ? [o.cartel[1]] : []), ...Object.values(o).flatMap(carteles)];
  for (const ac of new Set(carteles(D.TUTORIAL_ETAPAS))) { tabla.Eyecta = EYECTA[c]; const a = ac === 'EyectaTut' ? 'Eyecta' : ac; mira('cartel', a, ctrl(a)); }
  for (const { id, l } of lineas()) {
    const crudo = l[lang] || l.es, txt = txtOf(l);
    for (const m of crudo.matchAll(MARCA)) mira(id, accion(m[1]), ctrl(m[1]));
    if (!NOMBRA.test(crudo)) continue;
    if (!l.kb) { mal.push(`${id}: nombra un boton y no tiene linea de teclado (sale sin traducir): ${crudo}`); continue; }
    if (id === 'TUT4_EYECCION') { const e = c === 'mia' ? [15, 13, 4, 5] : [14, 12, 4, 5]; for (const n of e) if (!botones(txt.replace(/([▲▼◄►])/g, 'cruceta $1'), kind).includes(n)) mal.push(`${id}: falta ${n} en «${txt}»`); continue; }
    if (id === 'TUT1_SAL_BAJA') continue;   // (sin uso desde el 1/12, y cuenta la cobra vieja: PENDIENTE si vuelve)
    const va = new Set([...crudo.matchAll(/\{suelta\}|\b(?:L2|LT)\b/g)].flatMap(m => tabla[DE1[m[0]]].flat())), ve = new Set(botones(txt, kind, true));
    if (clave([[...va]]) !== clave([[...ve]])) mal.push(`${id}: «${txt}» (${[...ve]}), va ${[...va]}`);
  }
  // LAS LAMINAS, por el componente (render/control.js): la de la bomba pide MIRA y BOMBA; la del rasante, RASANTE. Y sus textos no nombran nada
  const deControl = ac => clave(deDibujos(control(ac)).map(a => a.map(m => m.b ?? (m.eje ? 'R' : 'L')))), va = a => clave(tabla[a]);
  for (const [ac, e] of [['MIRA', va('MiraB')], ['BOMBA', va('BombaBuque')], ['RASANTE', va('Rasante')], ['PAUSA', '9'], ['VOLVER', '1'], ['EYECTAR', '4+5']]) if (deControl(ac) !== e) mal.push(`${ac}: dibuja ${deControl(ac)}, va ${e}`);
  for (const k of ['demoBomba1n', 'demoBomba2n', 'demoBomba3n', 'demoRas1n', 'demoRas2n', 'demoRas3n']) if (T(k) === k || NOMBRA.test(T(k))) mal.push(`${k}: ${T(k)}`);
  setLang('es'); assert.deepEqual(mal, []);
});

// ---- 2. EN VUELO ----
const st = () => tut.estado(), cartelTut = () => carteles.vivos.find(x => x.id === 'tut');
const calma = () => { if (!run.gear) run.integ = 100; run.fuel = Math.max(run.fuel, 40); };
/** Los dibujos del cartel → alternativas; cada una, los mandos que hay que apretar a la vez. */
function deDibujos(gl) {
  const alts = [[]], nom = { ...PS, ...XB, ...COM };
  for (const g of gl) { const a = alts[alts.length - 1];
    if (g.k === 'sep') alts.push([]);
    else if (g.k === 'stick') a.push({ eje: g.lado === 'R' ? 2 : 0, dirs: g.dirs, veces: g.veces || 1 }, ...(g.clic || g.r3 ? [{ b: g.lado === 'R' ? 11 : 10 }] : []));
    else if (g.k === 'cruceta') a.push({ b: { u: 12, d: 13, l: 14, r: 15 }[g.dir] });
    else if (g.k === 'cara' || g.k === 'hombro') a.push({ b: nom[g.t] }); }
  return alts.filter(a => a.length);
}
const dibujos = () => { const c = cartelTut(); return c ? (c.partes ? c.partes.filter(p => !(p.hecha && /%/.test(p.txt || ''))).flatMap(p => p.gl || []) : c.glifos) || [] : []; };
const aprieta = (a, dir) => { for (const m of a) if (m.b != null) pon(m.b, 1); else { const d = dir || m.dirs[0]; if (d) axes[m.eje + (d === 'u' || d === 'd' ? 1 : 0)] = d === 'u' || d === 'l' ? -1 : 1; } };
const paso1 = () => { calma(); cuadros(1); };
/** Abre la etapa en el paso `id` y acepta los dialogos hasta que se practica. */
function abre(k, id) {
  suelta(); const n = D0.TUTORIAL_ETAPAS[k].pasos.findIndex(p => p.dice === id); assert.ok(n >= 0, id); w.__tutorial(k, n);
  for (let i = 0; i < 9000; i++) {
    const e = st(); if (e.id === id && e.fase === 'practica' && cartelTut()) { suelta(); for (let j = 0; j < 4; j++) paso1(); return; }
    const d = JSON.parse(w.__tutdbg()); pon(0, d.dlg && i % 24 < 5); paso1();
  }
  assert.fail(`${id}: no llego a practicarse (${JSON.stringify(st())} ${S.state})`);
}
const D0 = process.env.TUT_DATOS ? await import('../src/data/tutorial.js') : D;
/** Aprieta lo que muestra el cartel hasta que la consigna se cumple. `modo`: 'tiene' (mantener) · 'toque' (y soltar) · 'lados' · 'doble' · 'elige' (sostener el boton y señalar). */
function cumple(modo, max = 1200, antes) {
  const e0 = st(), cl = tut.consigna()?.clave, listo = () => { const e = st(), c = tut.consigna(); return e.fin || e.paso !== e0.paso || e.sub !== e0.sub || (c && c.hecho); };
  let dicho = '';
  for (let i = 0; i < max; i++) {
    if (listo()) { suelta(); for (let j = 0; j < 200 && st().paso === e0.paso && st().sub === e0.sub; j++) paso1(); return dicho; }
    const alts = deDibujos(dibujos()), a = alts[0] || []; if (a.length) dicho = JSON.stringify(alts);
    if (antes) antes(i);
    suelta();
    if (modo === 'tiene') aprieta(a);
    else if (modo === 'lados') aprieta(a, i % 160 < 80 ? 'l' : 'r');
    else if (modo === 'toque') { if (i % 40 < 8) aprieta(a.filter(m => m.b != null)); }
    else if (modo === 'elige') { if (i % 90 < 45) aprieta(i % 90 < 15 ? a.filter(m => m.b != null) : a); }   // el boton sostenido, despues el stick, y soltar
    else if (modo === 'suelta') { const [mira, ...tira] = a; aprieta([mira]); if (i > 60 && i % 40 < 8) aprieta(tira); }
    else if (modo === 'doble') { const f = i % 90; if (f < 5 || (f >= 9 && f < 14)) aprieta(a, 'r'); }
    paso1();
  }
  assert.fail(`${cl}: apretando lo que muestra (${dicho}) no se cumplio · ${S.state}`);
}
const alto = y => () => w.__alt(y);
const CASOS = process.env.TUT_CASO ? [process.env.TUT_CASO] : ['nueva', 'clasica', 'mia'];
for (const c of CASOS) {
  const caso = (nombre, f) => test(`en vuelo · ${c} · ${nombre}`, { skip }, () => { conecta(c === 'clasica' ? 'ps' : 'xbox'); conf(c); f(); });
  caso('etapa 1: despegar', () => { suelta(); w.__tutorial(0); for (let i = 0; i < 9000 && !(st().id === 'TUT1_DESPEGUE' && st().fase === 'practica' && cartelTut()); i++) { pon(0, JSON.parse(w.__tutdbg()).dlg && i % 24 < 5); paso1(); } cumple('tiene', 2500); });
  caso('etapa 1: subir, rolar', () => { abre(0, 'TUT1_GAS'); cumple('tiene'); abre(0, 'TUT1_ROLAR'); cumple('tiene'); cumple('tiene'); });   // (25/12: un lado por vez, y el dibujo muestra solo ese)
  caso('etapa 2: despegar primero', () => { suelta(); w.__tutorial(1); for (let i = 0; i < 9000 && !(st().id === 'TUT2_DESPEGUE' && st().fase === 'practica' && cartelTut()); i++) { pon(0, JSON.parse(w.__tutdbg()).dlg && i % 24 < 5); paso1(); }
    suelta(); for (let i = 0; i < 600; i++) paso1(); assert.equal(st().id, 'TUT2_DESPEGUE'); assert.equal(S.state, 'takeoff'); assert.ok(run.dist < 1, 'rodo solo: ' + run.dist);   // (sin tocar nada, espera)
    cumple('tiene', 2500); assert.equal(S.state, 'play'); });
  caso('etapa 1: poscombustion y cargarla', () => { abre(0, 'TUT1_TURBO_REG'); run.throttle = 0.3; cumple('tiene', 2500, alto(60)); assert.equal(tut.consigna()?.clave, 'tutC_cargaTurbo'); run.throttle = 0.9; cumple('tiene', 2500, alto(60)); });
  caso('etapa 1: el toque del rasante', () => {
    abre(0, 'TUT2_RASANTE'); for (let i = 0; i < 1500 && tut.consigna()?.clave !== 'tutC_activaRas'; i++) { w.__alt(4); paso1(); }
    paso1(); const alts = deDibujos(dibujos()); assert.ok(alts.length, 'sin boton en el cartel');
    for (const a of alts) { suelta(); for (let i = 0; i < 400 && run.aguante !== 1; i++) { w.__alt(4); paso1(); } aprieta(a); let ok = false; for (let i = 0; i < 9; i++) { w.__alt(4); paso1(); ok ||= !!inp.ras; } suelta(); assert.ok(ok, 'no toca la aguja: ' + JSON.stringify(a)); }
  });
  caso('etapa 2: el cañon', () => { abre(1, 'TUT2_CANON'); for (const a of deDibujos(dibujos()).filter(x => x[0].b != null)) { suelta(); for (let i = 0; i < 6; i++) paso1(); assert.ok(!inp.fire); aprieta(a); for (let i = 0; i < 9; i++) paso1(); assert.ok(inp.fire, 'no tira: ' + JSON.stringify(a)); } });
  caso('etapa 2: el tonel', () => { abre(1, 'TUT2_TONEL'); cumple('doble', 1500, alto(20)); });
  // (25/12) EL FRENO: esquiva el misil de atras; con otra pirueta tambien, pero no cuenta. Y combinado con la vuelta, el mortal
  caso('etapa 2: el freno', () => { abre(1, 'TUT2_MISIL_COLA'); const n0 = (run.misEsq || {}).cola || 0; let k = 0; for (let i = 0; i < 900 && ((run.misEsq || {}).cola || 0) === n0; i++) { suelta(); w.__alt(20); k = i % 90; if (missiles.some(m => m.practica) && (k < 5 || (k >= 9 && k < 14))) axes[0] = 1; paso1(); }
    assert.ok(run.misEsq.cola > n0, 'el tonel no lo esquivo'); assert.equal(st().id, 'TUT2_MISIL_COLA'); assert.ok(!tut.consigna().hecho, 'conto otra pirueta');
    suelta(); for (let i = 0; i < 600 && (run.mv || !missiles.some(m => m.practica && m.fase === 'guia')); i++) { w.__alt(20); paso1(); }
    cumple('toque', 900, alto(20)); });
  caso('etapa 2: el mortal, frenando y dando la vuelta', () => { abre(1, 'TUT2_MORTAL'); const [fr, su, ba] = cartelTut().partes.map(p => deDibujos(p.gl)[0]); let vio = false;
    for (let i = 0; i < 600 && st().id === 'TUT2_MORTAL' && !tut.consigna()?.hecho; i++) { suelta(); if (i < 6) aprieta(fr); else if (i >= 25 && i < 33) aprieta(su); else if (i >= 38 && i < 46) aprieta(ba); paso1(); vio ||= run.mv === 'mortal'; }
    suelta(); assert.ok(vio, 'no salio el mortal'); assert.ok(tut.consigna()?.hecho, 'no se cumplio'); });
  caso('etapa 2: las chafitas', () => { abre(1, 'TUT2_CHAFITAS'); cumple('toque', 600, alto(20)); });
  caso('etapa 2: la concentracion', () => { abre(1, 'TUT2_MOMENTUM'); cumple('tiene', 900); assert.equal(tut.consigna()?.clave, 'tutC_momentum'); cumple('toque', 600, alto(8)); });
  caso('etapa 3: el radar', () => { abre(2, 'TUT3_RADAR'); cumple('tiene'); cumple('tiene'); });
  caso('etapa 3: elegir el arma', () => { abre(2, 'TUT3_SECUND'); cumple('elige', 900, alto(12)); assert.equal(tut.consigna()?.clave, 'tutC_secBomba'); cumple('elige', 900, alto(12)); });   // (25/12: el toque ya no cambia el arma)
  caso('etapa 3: la bomba', () => { abre(2, 'TUT3_BLANCO'); run.secundaria = 'bomba'; cumple('suelta', 900, alto(12)); });
  caso('etapa 3: la Chancha', () => { suelta(); const n = D0.TUTORIAL_ETAPAS[2].pasos.findIndex(p => p.dice === 'TUT3_CHANCHA'); w.__tutorial(2, n, true); for (let i = 0; i < 9000 && !(st().id === 'TUT3_CHANCHA' && st().fase === 'practica' && cartelTut()); i++) { pon(0, JSON.parse(w.__tutdbg()).dlg && i % 24 < 5); w.__alt(12); paso1(); } cumple('toque', 900, alto(12)); });
  // (la etapa 4 no se vuela aca: en Node el mundo de las islas no carga. El 24/12 se probo en Electron: la bomba sale con las tres)
}

// ---- 3. CAMBIAR EN LA PAUSA ----
const toca = i => { suelta(); paso1(); pon(i, 1); for (let j = 0; j < 4; j++) paso1(); pon(i, 0); for (let j = 0; j < 4; j++) paso1(); };
test('en la pausa, a mitad de una etapa, cambia el cartel', { skip }, () => {
  conecta('xbox'); conf('nueva'); abre(1, 'TUT2_CHAFITAS'); const ver = () => clave(deDibujos(dibujos()).map(a => a.map(m => m.b)));
  assert.equal(ver(), '1'); toca(9); assert.ok(JSON.parse(w.__tutdbg()).paused); conf('mia'); toca(9); assert.ok(!JSON.parse(w.__tutdbg()).paused); paso1(); assert.equal(ver(), clave([[0, 3]]));
});
const nombraBuque = D0.TUT_SCENES.TUT3_BLANCO.lineas.some(l => NOMBRA.test(l.es));   // (con las lineas nuevas no hay nada que rehacer)
test('…y tambien el dialogo que quedo congelado, si nombra botones', { skip }, () => {
  // (25/12) ya no nombra ninguno, y es la regla (24/12: los personajes no nombran controles): entonces se mira eso, en vez de saltearla
  if (!nombraBuque) { for (const l of D0.TUT_SCENES.TUT3_BLANCO.lineas) for (const t of [l.es, l.en]) assert.ok(!NOMBRA.test(t || ''), 'el dialogo nombra un control: ' + t); return; }
  conecta('xbox'); conf('nueva'); suelta(); const n = D0.TUTORIAL_ETAPAS[2].pasos.findIndex(p => p.dice === 'TUT3_BLANCO'); w.__tutorial(2, n);
  for (let i = 0; i < 9000 && !/LT/.test(radio.wrap.join(' ')); i++) { pon(0, JSON.parse(w.__tutdbg()).dlg && i % 24 < 5); paso1(); }
  suelta(); paso1(); assert.match(radio.wrap.join(' '), /LT .*con X/); toca(9); assert.ok(JSON.parse(w.__tutdbg()).paused, 'no pauso'); conf('mia'); toca(9); paso1();
  assert.match(radio.wrap.join(' '), /mantené RT .*con B/, radio.wrap.join(' '));
});

// ---- LOS OTROS APARATOS: teclado, teclado + mouse y HOTAS. Lo que se espera, escrito a mano ----
const gs = gl => gl.map(g => g.k === 'sep' ? '|' : g.k === 'stick' ? 'stick' + g.lado : g.k === 'cruceta' ? 'cruz' + g.dir : g.k === 'raton' ? 'mouse-' + g.b : g.t || g.k).join(' ');
const APARATOS = {
  teclado: { Gun: /ESPACIO/, MIRA: /^↓$/, BOMBA: /^↓ \+ ESPACIO$/, PAUSA: /^ESC$/, RASANTE: /^V$/, VOLVER: /^←$/, Eyecta: /^mantener Q \+ E \| ← \+ →$/, EYECTAR: /^Q \+ E \| ← \+ →$/ },
  mouse: { Gun: /mouse-izq/, MIRA: /^mouse-der$/, BOMBA: /^mouse-der \+ mouse-izq$/, PAUSA: /^ESC$/, VOLVER: /^←$/, Eyecta: /^mantener Q \+ E$/, EYECTAR: /^Q \+ E$/ },
  hotas: { Gun: /GATILLO/, MIRA: /^L3$/, BOMBA: /^L3 \+ GATILLO$/, PAUSA: /^ST$/, Chapitas: /^R2$/, Tempo: /^R3$/, Boost: /^○$/, VOLVER: /^R2$/, EYECTAR: /^○ \+ R3$/ },
};
const HOTAS = () => [{ index: 0, connected: true, id: 'T.Flight Hotas X (Vendor: 044f Product: b108)', mapping: '', axes: [0, 0, 0, 0, 0, 0, 0, 0, 0, 3.28], buttons: Array.from({ length: 12 }, () => ({ pressed: false, value: 0 })) }];
const aparato = a => { suelta(); padInfo.raton = a === 'mouse'; padInfo.fijo = a === 'teclado' || a === 'mouse' ? 'teclado' : 'pad'; if (a === 'hotas') pads = HOTAS(); cuadros(3); };
for (const a in APARATOS) test(`el componente · ${a}`, { skip }, () => {
  conecta('xbox'); conf('nueva'); aparato(a); const mal = [];
  for (const [ac, re] of Object.entries(APARATOS[a])) { const v = gs(control(ac)); if (!re.test(v)) mal.push(`${ac}: «${v}»`); }
  for (const lang of ['es', 'en']) { setLang(lang); for (const et of D.TUTORIAL_ETAPAS) for (const p of et.pasos) for (const ids of [p.teclas, ...(p.sigue || []).map(x => x.teclas)]) if (ids && (!p.vert || p.vert.includes('reg'))) { const v = gs(controles(ids)); if (!v || /\bctrl|undefined|\(|\)/.test(v)) mal.push(`${lang} ${p.dice} ${ids}: «${v}»`); } }
  setLang('es'); assert.deepEqual(mal, []);
});
test('el cartel que esta en pantalla cambia al agarrar otro aparato, sin tocar nada mas', { skip }, () => {
  conecta('ps'); conf('nueva'); abre(1, 'TUT2_CHAFITAS'); const ver = () => gs(dibujos()), vistos = [];
  const mira = () => { for (let i = 0; i < 3; i++) paso1(); vistos.push(ver()); };
  mira(); aparato('teclado'); mira(); aparato('hotas'); mira(); conecta('xbox'); mira(); setMandoConf('mia'); mio.mapa.Chapitas = [0, 3]; mio.v++; mira();
  assert.equal(vistos[0], '◯'); assert.match(vistos[1], /^C$/); assert.equal(vistos[2], 'R2'); assert.equal(vistos[3], 'B'); assert.equal(vistos[4], 'A + Y');
});
test('sin cambios no se rehace nada, y dos aparatos a la vez no titilan', { skip }, () => {
  conecta('ps'); conf('nueva'); assert.equal(control('Gun'), control('Gun')); assert.equal(controles(['Mant', '+', 'Boost']), controles(['Mant', '+', 'Boost']));
  const g0 = control('Gun'); setMandoConf('clasica'); assert.notEqual(control('Gun'), g0); setMandoConf('nueva');
  let t = 1e7, cambios = 0, antes; padInfo.uso = null; usa('pad', t); antes = padInfo.uso;
  for (let i = 0; i < 120; i++) { t += 16; usa(i % 2 ? 'pad' : 'teclado', t); if (padInfo.uso !== antes) { cambios++; antes = padInfo.uso; } }
  assert.equal(cambios, 0, 'titila'); t += USO_MS + 1; usa('teclado', t); assert.equal(padInfo.uso, 'teclado', 'dejando el joystick, pasa al teclado');
  // un stick con deriva, clavado pasando la mitad: el teclado se queda
  padInfo.fijo = null; axes[0] = 0.7; cuadros(3); padInfo.uso = 'teclado'; cuadros(60); assert.equal(padInfo.uso, 'teclado', 'la deriva le gana al teclado'); suelta(); padInfo.fijo = 'pad';
});

// ---- 4. SIN BOTON ----
test('una accion sin boton lo dice, y el paso no se cumple solo', { skip }, () => {
  conecta('xbox'); conf('mia'); mio.mapa.Chapitas = []; mio.v++; assert.equal(padTexto(T('ctrlChapitasP')), 'sin botón'); setLang('en'); assert.equal(padTexto(T('ctrlChapitasP')), 'no button'); setLang('es');
  abre(1, 'TUT2_CHAFITAS'); assert.match(dibujos().map(g => g.t).join(' '), /sin botón/); for (let i = 0; i < 1200; i++) { w.__alt(20); paso1(); } assert.equal(st().id, 'TUT2_CHAFITAS'); assert.ok(!tut.consigna().hecho);
  toca(9); assert.ok(JSON.parse(w.__tutdbg()).paused); mio.mapa.Chapitas = [0, 3]; mio.v++; toca(9); cumple('toque', 600, alto(20));   // con un boton puesto desde la pausa, el paso sigue
  mio.mapa.Msl = []; mio.v++; assert.match(mioTexto('soltala con {suelta}'), /sin botón/); bMio.reinicia(); setMandoConf('nueva');
});
test.after(() => setTimeout(() => process.exit(process.exitCode || 0), 50));

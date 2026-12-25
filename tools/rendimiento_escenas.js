// LAS ESCENAS DE `npm run rendimiento` (24/12/2026). Lo lanza tools/rendimiento.js, no se corre suelto.
//   electron tools/rendimiento_escenas.js <copia del juego> <carpeta de datos> <escena,escena> [perfil]
// Corre el electron/main.js real de la COPIA, escondido y mudo, con su propia carpeta de datos (no toca la partida del autor), y vuela cada escena
// con el mismo azar. Escribe un renglon `MEDIDA {json}` por escena. Con `perfil` ademas dice cuantos ms por cuadro gasta cada funcion.
const { app, BrowserWindow } = require('electron'), path = require('path');
const [RAIZ, DATOS, LISTA, PERFIL] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('enable-precise-memory-info');   // (sin esto la memoria viene redondeada y no se puede contar por cuadro)
app.setPath('userData', DATOS); app.setPath = () => {};
for (const k of ['show', 'focus', 'setSimpleFullScreen', 'setFullScreen', 'maximize']) BrowserWindow.prototype[k] = function () {};
BrowserWindow.prototype.isSimpleFullScreen = () => false;
app.on('ready', () => app.dock && app.dock.hide());
setTimeout(() => { console.log('FALLO: tardo mas de 4 minutos'); app.exit(1); }, 240000);

// el medidor: envuelve el requestAnimationFrame del juego. `__antes` corre justo antes de cada cuadro (clava el avion donde la escena lo necesita).
// EL RELOJ ES PROPIO: cada cuadro le dice al juego que pasaron 1/120 s justos. Con el reloj de verdad, el mismo azar caia en otro cuadro y PATRIA mostraba
// otra cosa en cada pasada: la memoria por cuadro iba de 186 a 389 KB sin tocar una linea. Lo que se MIDE va siempre con el reloj real.
// (Un cuadro que tarda mas de 1/120 s adelanta el reloj lo que tardo: nunca vuelve para atras.)
// T.n = cuadros desde la semilla · __en(k,f) = hacer f dentro de k cuadros · __medir(k) = medir T.dur cuadros a partir de ahi (entre T.de y T.a)
const MEDIDOR = `(()=>{const r=requestAnimationFrame,real=performance.now.bind(performance),PASO=1000/120,T=window.__T={L:[],mem:0,sube:0,n:0,de:Infinity,a:Infinity,en:{}};
 let v=real(),t0=v,dada=v,ult=-1;performance.now=()=>dada=Math.max(dada,v+real()-t0);window.__antes=null;
 window.__en=(k,f)=>{T.en[T.n+k]=f};window.__medir=k=>{T.de=T.n+k;T.a=T.de+T.dur};
 window.__tecla=(baja,code,key)=>window.dispatchEvent(new KeyboardEvent(baja?'keydown':'keyup',{code,key,bubbles:true,cancelable:true}));
 window.__enter=()=>{__tecla(1,'Enter','Enter');__tecla(0,'Enter','Enter')};
 // el avion quieto en su altura, con combustible; con falta ademas pone el buque a esa distancia
 window.__clavar=(falta,y)=>{window.__antes=()=>{const M=window.__MEDIR;if(falta)M.blanco.ponerFalta(falta);M.plane.x=0;M.plane.y=y;M.plane.vx=M.plane.vy=0;M.run.fuel=90}};
 // CICLO despega con el gas a fondo; f corre en el cuadro en que ya esta volando
 window.__despega=f=>{window.__ciclo('sky');const gas=b=>{__tecla(b,'KeyW','w');__tecla(b,'KeyR','r')};window.__antes=()=>{if(JSON.parse(window.__estado()).st==='play'){gas(0);window.__antes=null;const c=window.__MEDIR.cfg;c.sky='dusk';c.rain=0;f()}else if(T.n%30===0)gas(1)}};
 window.requestAnimationFrame=f=>r(n=>{if(n!==ult){ult=n;v=Math.max(v+PASO,dada);t0=real();T.n++;if(T.en[T.n])T.en[T.n]()}
  const j=f.name!=='pollGamepad';if(j&&window.__antes)window.__antes();const a=real();f(v);
  if(j&&T.n>=T.de&&T.n<T.a){T.L.push(real()-a);const m=performance.memory.usedJSHeapSize;if(T.mem&&m>T.mem)T.sube+=m-T.mem;T.mem=m}});
 let s=1;window.__semilla=v=>{s=v>>>0;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}})()`;

async function main() {
  process.argv.splice(1, process.argv.length - 1, RAIZ, '--full'); process.chdir(RAIZ);
  let cargado; const fin = new Promise(r => { cargado = r; }), carga = BrowserWindow.prototype.loadFile;
  BrowserWindow.prototype.loadFile = async function (...a) { await carga.apply(this, a); cargado(this); };
  require(path.join(RAIZ, 'electron/main.js'));
  const c = (await fin).webContents, js = s => c.executeJavaScript(s); c.setBackgroundThrottling(false);
  const dbg = c.debugger; dbg.attach('1.3');
  const est = async () => JSON.parse(await js('window.__estado()')).st;
  const vuela = async n => { const s = await est(); if (s !== 'play') throw Error(`${n}: no esta volando (${s})`); };
  if (!await js('!!window.__MEDIR')) throw Error('la copia no trae la entrada de medicion');
  await js("localStorage.setItem('rasante_tutorial','[0,1,2,3,4,5]');0"); await js(MEDIDOR); await sleep(4000);
  await js('window.__trailerInmortal=true;0');

  // (si el poder se apaga en el medio, la escena mediria PATRIA comun: se mira al empezar y al terminar)
  const prendido = async () => { if (!JSON.parse(await js('window.__rsdbg()')).on) throw Error('rasante: el poder no esta prendido'); };

  // Cada escena arranca en el mismo instante que la semilla (`lanza`) y dura `seg` segundos de vuelo, a 120 cuadros por segundo. Todo lo que pasa en el
  // medio va por CUADRO y no por reloj, asi las dos versiones vuelan exactamente lo mismo.
  const ESCENAS = {
    patria: { seg: 6, lanza: "window.__patria({sky:'clear'});__medir(600)" },
    rasante: { seg: 6, lanza: "window.__patria({sky:'dawn'});__en(600,()=>window.__rasLanzar(14));__medir(740)", antes: () => prendido(), despues: () => prendido() },
    islas: { seg: 5, lanza: 'window.__sobrevuelo(0);__medir(840)' },
    ciclo: { seg: 5, lanza: '__despega(()=>{__clavar(0,14);__medir(240)})' },
    // el buque de cerca, con cuatro impactos: es lo mas caro que hay
    buque: { seg: 5, lanza: `__MARCAS=0;__despega(()=>{window.__buqueSet('HMS ARDENT');__clavar(300,9);
      __en(60,()=>{const B=window.__MEDIR.blanco,e=B.estado();for(const x of [-18,12,0,-30]){B.golpe({x,y:e.base+4,z:e.z+2,exocet:true},e.z-20);Object.assign(e,{hundido:false,dano:0,sinkT:0,lento:false,cumplido:false,lentoPend:false})}window.__MARCAS=e.marcas.length});
      __en(660,()=>__clavar(70,9));__medir(800)})`, antes: async () => { if (!await js('window.__MARCAS')) throw Error('buque: los impactos no entraron'); } },
    // el ataque de la etapa 3 del tutorial, desde 900 m: acercarse, soltar, pegarle y pasar
    ataque: { seg: 12, lanza: `window.__tutorial(2,4);for(let i=1;i<=24;i++)__en(i*36,__enter);window.__TIRO=0;__medir(438);
      __en(436,()=>{window.__MEDIR.blanco.ponerFalta(900);window.__antes=()=>{const M=window.__MEDIR,B=M.blanco,h=B.hud(),e=B.estado(),a=B.altIdeal();
        M.plane.x=0;M.plane.y=(e.z<60&&e.z>-10)?Math.max(20,a[1]):(a[0]+a[1])/2;M.plane.vx=M.plane.vy=0;M.run.fuel=90;if(h&&h.listo&&!window.__TIRO){window.__TIRO=1;window.__bomba()}}})`,
      despues: async () => { if (!await js('window.__TIRO')) throw Error('ataque: no llego a soltar la bomba'); } },
  };

  for (const n of LISTA.split(',')) {
    const E = ESCENAS[n];
    try {
      await js("__T.de=__T.a=Infinity;__T.en={};window.__antes=null;window.__pantalla('modeselect');window.__semilla(7);0"); await sleep(600);
      const hasta = async (cond, que) => { for (let i = 0; !await js(cond); i++) { if (i > 400) throw Error(`${n}: ${que}`); await sleep(100); } };
      await js(`Object.assign(__T,{L:[],mem:0,sube:0,n:0,dur:${E.seg * 120}});window.__semilla(7);${E.lanza};0`); await hasta('__T.n>=__T.de-20', 'no llego a volar');
      if (E.antes) await E.antes();
      if (PERFIL) { await dbg.sendCommand('Profiler.enable'); await dbg.sendCommand('Profiler.setSamplingInterval', { interval: 250 }); await dbg.sendCommand('Profiler.start'); }
      await hasta('__T.n>=__T.a', 'el juego no avanza');
      const { L, sube } = JSON.parse(await js('JSON.stringify({L:__T.L,sube:__T.sube})'));
      const p = PERFIL ? (await dbg.sendCommand('Profiler.stop')).profile : null;
      await vuela(n); if (E.despues) await E.despues();
      L.sort((a, b) => a - b); const q = k => +(L[Math.min(L.length - 1, Math.floor(L.length * k))] || 0).toFixed(2);
      console.log('MEDIDA ' + JSON.stringify({ n, cuadros: L.length, p50: q(.5), p95: q(.95), peor: q(1), kb: Math.round(sube / 1024 / L.length), errores: await js('(window.__errores||[]).length'), ...(p ? { fn: porFuncion(p, L.length) } : {}) }));
    } catch (e) { console.log('MEDIDA ' + JSON.stringify({ n, fallo: String(e.message || e) })); }
  }
  app.exit(0);
}

/** ms por cuadro de cada funcion del juego; lo nativo (drawImage, fill...) se le carga a la funcion que lo llamo. */
function porFuncion(p, cuadros) {
  const N = new Map(p.nodes.map(n => [n.id, n])), pa = new Map(), S = {};
  for (const n of p.nodes) for (const h of n.children || []) pa.set(h, n.id);
  p.samples.forEach((id, i) => {
    let x = id; while (!N.get(x).callFrame.url && pa.get(x)) x = pa.get(x);
    const f = N.get(x).callFrame; if (!f.url) return;
    const k = f.functionName + ':' + f.lineNumber; S[k] = (S[k] || 0) + p.timeDeltas[i] / 1000 / cuadros;
  });
  return S;
}
main().catch(e => { console.log('FALLO: ' + (e && e.message || e)); app.exit(1); });

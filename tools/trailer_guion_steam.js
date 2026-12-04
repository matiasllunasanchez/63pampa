// EL GUION DEL TRAILER DE STEAM (4/12, el autor: "un nuevo trailer para STEAM ya que lo que hay esta viejo").
// El papel esta en docs/produccion/GUION_TRAILER_STEAM.md (v2): cuatro tramos sobre `fiel_de_plata`
//
//   A  0:00–0:31  intro epica      el mar al ras, el despegue con su rotulo, las estampitas
//   B  0:31–0:56  entrada fuerte   el tutorial, el selector, las piruetas
//   C  0:56–1:21  entrada grande   el radar, el Sidewinder y el chaff, la suelta, el libro de vuelo
//   D  1:21–1:37  remate           el banco, la campaña, el titulo
//
// Se filma con el juego COMPLETO (`--full`, como amigos y Steam):
//   npm run trailer -- --guion tools/trailer_guion_steam.js --full --probar
//   npm run trailer -- --guion tools/trailer_guion_steam.js --full --sonido --oculto --out trailer/steam/crudo.mp4
// Los planos duran lo que piden los tramos; los cortes finos van en el montaje.
const FUEGO = 'KeyX', TURBO = 'KeyC', CHAFF = 'KeyR';
const OK = 'Enter', ABJ = 'ArrowDown', MIZQ = 'ArrowLeft', MDER = 'ArrowRight';
const A4B = 0, DAGGER = 1;
const PULSO = 0.928;   // el pulso de fiel_de_plata (medido: 0,93 s)

// LOS DIALOGOS QUE PARAN EL MUNDO (el Pichon en el tutorial, Condor en las misiones): el jugador los lee y aprieta ENTER.
// Sin esto el plano sale congelado detras de la caja (4/12, el autor: "se traba el juego, no esta volando"). Cada 0,25 s
// (reloj del juego) mira si hay uno en pausa y aprieta ENTER: la primera completa el texto, la siguiente sigue.
const ACEPTA = `clearInterval(window.__trAcepta); window.__trAcepta = setInterval(() => { try { if (JSON.parse(window.__tutdbg()).dlg) for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code: 'Enter', key: 'Enter', bubbles: true })); } catch (e) { } }, 250)`;
const TUT = k => `window.__trailerInmortal = true; window.__tutorial(${k}); ${ACEPTA}`;

const VOLANDO = (over = {}, piloto = {}, avion = A4B) => [
  `window.__trailerInmortal = true`,
  `window.__malvinas && window.__malvinas(false)`,
  `window.__avion(${avion})`, `window.__patria()`, `window.__vidas(99)`,
  ...Object.entries(over).map(([k, v]) => `window.__cfgset(${JSON.stringify(k)}, ${JSON.stringify(v)})`),
  `window.__tr.piloto(${JSON.stringify({ alt: 13, vagar: 9, ritmo: 0.5, ...piloto })})`,
].join('; ');
const MOMENTO = (id, piloto = {}) => [
  `window.__trailerInmortal = true`,
  `window.__malvinas && window.__malvinas(false)`,
  `window.__prb(${JSON.stringify(id)})`, `window.__vidas(99)`, ACEPTA,
  piloto === null ? '' : `window.__tr.piloto(${JSON.stringify({ alt: 13, vagar: 8, ritmo: 0.5, ...piloto })})`,
].filter(Boolean).join('; ');
const ISLAS = ({ lon, lat, alt = 60, rumbo = 90, vista = 0, radar = true, avion = A4B, clima = 'despejado', piloto = 25 }) => ({
  prep: [`window.__trailerInmortal = true`, `window.__malvinas(true)`, `window.__malvinas({ radar: ${radar} })`,
    `window.__avion(${avion})`, `window.__patria()`, `window.__vidas(99)`].join('; '),
  calentar: 8,
  despues: [`window.__clima(${JSON.stringify(clima)})`, `window.__vidas(99)`,
    `window.__malvinas({ lon: ${lon}, lat: ${lat}, alt: ${alt}, rumbo: ${rumbo} })`,
    `window.__malvinas({ vista: ${vista} })`,
    piloto ? `window.__tr.piloto({ alt: ${piloto}, vagar: 0 })` : ''].filter(Boolean).join('; '),
  calentar2: 4.2,
});
// las estampitas que se muestran destapadas (las demas siguen como las tenga el perfil del que filma)
const ESTAMPITAS = ['rasante', 'salitre', 'frio', 'chancha', 'espoletas', 'radar', 'seadart', 'eyeccion', 'seacat', 'seawolf', 'sidewinder',
  'antiaereo', 'misil_exocet', 'radar_sue', 'cabina_harrier', 'cabina_a4'];   // los 16 temas
const pulsos = (desde, n, toque) => Array.from({ length: n }, (_, i) => ({ t: +(desde + i * PULSO).toFixed(3), toque }));

module.exports = [
  // ============ A · LA INTRO (0:00–0:31) ============
  // 1. el gancho (4/12, el autor: "como pasa en el tutorial pero sin el mensaje, el avion sin despegar, el pasto
  // moviendose, el atardecer de fondo"): la cabecera de la etapa 1, quieto, sin la caja de radio. 7 s: a los ~7,2 entra la
  // leccion del Turco (gas y arriba), que oscurece la pantalla
  { id: 'gancho', dur: 7.0, prep: `window.__trailerInmortal = true; window.__trailerSinRadio = true; window.__tutorial(0); ${ACEPTA}`,
    calentar: 2.5, teclear: false },
  // 2. el despegue del libro de vuelo, con el rotulo tipeandose (r6: el Neptune a buscar al Belgrano)
  { id: 'despegue', dur: 9.0, prep: `window.__trailerSinRadio = false; window.__trailerInmortal = true; window.__malvinas && window.__malvinas(false); window.__libroVolar('r6', 0)`,
    calentar: 0.2, teclear: false },
  // 3. las estampitas: el album abierto en los temas, bajando de a una al pulso
  { id: 'estampitas', dur: 11.0, prep: [`window.__malvinas && window.__malvinas(false)`,
    ...ESTAMPITAS.map(id => `window.__albumDar(${JSON.stringify(id)})`), `window.__album(0, 0)`].join('; '),
    calentar: 0.4, teclear: false, marcas: pulsos(2.2, 8, MDER) },

  // ============ B · LA ENTRADA FUERTE (0:31–0:56) ============
  // 5. el tutorial: el cañon contra los Harriers y las islas (la bomba sale en la suelta; el despegue jugable de la etapa 1 no
  // arranco con el piloto, 4/12)
  { id: 'tut_pelear', dur: 4.2, prep: TUT(1), calentar: 4 },
  { id: 'tut_islas', dur: 4.2, prep: TUT(3), calentar: 12 },   // (al arrancar se encadenan los dialogos del Turco y del Pichon)
  // 6. el selector sin candados, una ficha por pulso
  { id: 'selector', dur: 7.0, prep: `window.__trailerAviones = true; window.__malvinas && window.__malvinas(false); window.__avion(0); window.__pantalla('menu')`,
    calentar: 0.6, teclear: false, marcas: pulsos(0.5, 7, MDER) },
  // 7. las piruetas, una por compas
  { id: 'piruetas', dur: 8.0, prep: VOLANDO({ sky: 'sun' }, { alt: 13 }), calentar: 1.5,
    marcas: [{ t: 0.3, js: `window.__mv('tonel', 1)` }, { t: 2.2, js: `window.__mv('splits', 1)` },
      { t: 4.1, js: `window.__mv('cobra', 1)` }, { t: 6.0, js: `window.__mv('salto', 1)` }] },

  // ============ C · LA ENTRADA GRANDE (0:56–1:21) ============
  // 8. el radar de ellos en la bahia, y un Sidewinder en la cola que se pierde con el chaff
  // (4/12: el de las islas en la Bahia San Carlos se clavaba contra un cerro a los 1 s — con __trailerInmortal el choque
  // no mata y el avion queda quieto; sin eso pasa al relevo. Va el pasillo con las alarmas del radar)
  { id: 'radar', dur: 4.0, prep: MOMENTO('suelta', { alt: 12, vagar: 7, ritmo: 0.7 }), calentar: 4,
    antes: [{ js: `window.__estset(4)` }], marcas: [{ t: 0.1, js: `window.__estset(4)` }] },
  { id: 'chaff', dur: 4.0, prep: VOLANDO({ sky: 'dawn' }, { alt: 12 }), calentar: 1.5,
    marcas: [{ t: 0.2, js: `window.__chapitas(3); window.__cola(-14)` }, { t: 1.4, toque: CHAFF }] },
  // 9. la suelta sobre el buque (el buque arranca a 4 km: se acerca con __dist y se suelta a mano)
  { id: 'suelta', dur: 5.5, prep: MOMENTO('suelta', { alt: 12, vagar: 3, ritmo: 0.6 }), calentar: 4,
    antes: [{ js: `window.__trSolto = false; { const d = JSON.parse(window.__dist(0)); window.__dist(d.obj - 420); }` }],
    // (se suelta cuando el semaforo dice listo: se pregunta cada 0,2 s y la primera vez que da, va)
    marcas: Array.from({ length: 30 }, (_, i) => ({ t: +(0.4 + i * 0.2).toFixed(1),
      js: `{ const s = JSON.parse(window.__suelta()); if (s.listo && !window.__trSolto) { window.__trSolto = true; window.__bomba(); } }` })) },
  // 10. el libro de vuelo: el ultimo Exocet en EL PULSO
  // (sin toques de calentamiento: en EL PULSO cualquier tecla es un error y se pierde)
  { id: 'pulso', dur: 9.0, prep: MOMENTO('pulso', null), calentar: 0.3, teclear: false, antes: [{ js: `window.__tr.pulso(9)` }] },

  // ============ D · EL REMATE (1:21–1:37) ============
  // 11. el banco de cartas: una carta leida con su carita, y el buque que vuela
  { id: 'banco', dur: 4.0, prep: `window.__bancoAbrir(['destrabar', 'chafitas1', 'brp', 'siliconado'])`, calentar: 0.6, teclear: false,
    marcas: [{ t: 0.9, toque: MDER }, { t: 1.9, toque: MDER }, { t: 2.8, toque: MIZQ }] },
  { id: 'cadena', dur: 3.0, prep: MOMENTO('cadena', { alt: 11, vagar: 3, ritmo: 0.5 }), calentar: 10 },
  // 12. la campaña: HISTORIA, con el Cuaderno de Mateo
  { id: 'campana', dur: 5.0, prep: `window.__malvinas && window.__malvinas(false); window.__pantalla('campmenu')`, calentar: 0.4, teclear: false,
    marcas: [{ t: 0.8, toque: 'ArrowUp' }, { t: 1.6, toque: OK }] },
  // 13. el titulo
  { id: 'cierre', dur: 4.0, prep: `window.__malvinas && window.__malvinas(false); window.__pantalla('title')`, teclear: false },
];

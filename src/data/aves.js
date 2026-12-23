// LAS AVES (Y EL AVION LEJANO) DE UPGRADE, EN NUMEROS (22/12, el autor: "mejora los pajaros y las cosas del fondo"). Las dibuja
// render/torneado.js: no hay hojas, hay medidas. Todo en medias envergaduras: el ala abierta llega a 1.
//   cuerpo   [z, radio, alto, color] de la punta del pico (o la trompa) a la cola; z hacia adelante
//   cola     [z donde nace, z donde termina, medio ancho en la punta]
//   ala      [distancia al cuerpo, z del borde de ataque, z del borde de fuga], de la raiz a la punta · muneca: donde se dobla
//   bate     el aletazo: alto del brazo, cuanto se atrasa la mano, hacia donde se apoya, cuanto se recoge al subir
//   planea   el angulo del brazo y el de la mano con el ala quieta (sin esto, no planea)
//   pinta    colores: ala de arriba y de abajo segun el lugar (s: 0 raiz, 1 punta; c: 0 borde de ataque, 1 de fuga)
const c = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const B = { blanco: c('#f1f2ee'), gris: c('#a3aeb5'), negro: c('#23282c'), pico: c('#d98a2e'), pardo: c('#4a4036'), pardo2: c('#6e6152'), hueso: c('#cbbd92'), lomo: c('#1f282c'), canela: c('#8a5a34'), verde: c('#2f5a48'), chapa: c('#8d979e'), chapa2: c('#6d777e') };

export const AVES = {
  // LA GAVIOTA: blanca, el manto gris y la punta negra. La mano mas caida que el brazo: esa M es lo que la dice
  gaviota: { cuerpo: [[.46,.006,.0,B.pico],[.37,.026,.005,B.pico],[.33,.056,.012,B.blanco],[.27,.064,.014,B.blanco],[.20,.060,.008,B.blanco],[.06,.094,-.01,B.blanco],[-.10,.088,-.008,B.blanco],[-.26,.045,.004,B.blanco]], cola: [-.22,-.47,.10], cCola: B.blanco,
    ala: [[.05,.13,-.13],[.24,.19,-.11],[.44,.24,-.06],[.64,.15,-.08],[.84,.0,-.15],[1,-.17,-.20]], muneca: .44, bate: [.62,.52,.14,.55], planea: [.20,-.34],
    arriba: (s, z) => (s > .80 ? B.negro : z > .80 ? B.blanco : B.gris), abajo: (s, z) => (s > .86 ? B.negro : B.blanco) },
  // EL ALBATROS: alas largas y finas, tiesas. Casi no aletea
  albatros: { cuerpo: [[.40,.008,.0,B.hueso],[.31,.024,.005,B.hueso],[.27,.050,.01,B.blanco],[.21,.056,.012,B.blanco],[.14,.056,.004,B.blanco],[.0,.082,-.008,B.blanco],[-.16,.072,-.004,B.blanco],[-.29,.034,.004,B.blanco]], cola: [-.25,-.38,.06], cCola: B.gris,
    ala: [[.05,.07,-.09],[.26,.10,-.08],[.48,.12,-.05],[.70,.06,-.06],[.88,-.02,-.09],[1,-.10,-.12]], muneca: .48, bate: [.40,.26,.06,.35], planea: [.07,-.17],
    arriba: () => B.negro, abajo: (s, z) => (s > .92 || z < .16 || z > .90 ? B.negro : B.blanco) },
  // EL PETREL: pardo entero, planeador
  petrel: { cuerpo: [[.45,.010,.0,B.hueso],[.36,.032,.004,B.hueso],[.32,.056,.01,B.pardo2],[.25,.060,.01,B.pardo2],[.16,.062,.004,B.pardo],[.02,.092,-.008,B.pardo],[-.16,.082,-.004,B.pardo],[-.30,.040,.004,B.pardo]], cola: [-.26,-.42,.08], cCola: B.pardo,
    ala: [[.05,.10,-.11],[.26,.14,-.10],[.46,.17,-.06],[.68,.09,-.08],[.86,-.01,-.12],[1,-.13,-.16]], muneca: .46, bate: [.44,.30,.05,.4], planea: [.06,-.15],
    arriba: () => B.pardo, abajo: (s, z) => (z < .2 ? B.pardo2 : B.pardo) },
  // EL CORMORAN: lomo negro y panza blanca, el cuello estirado y el aletazo corrido. No planea
  cormoran: { cuerpo: [[.70,.010,.02,B.pico],[.60,.022,.02,B.pico],[.56,.044,.022,B.lomo],[.50,.044,.022,B.lomo],[.40,.036,.018,B.lomo],[.28,.048,.010,B.lomo],[.12,.088,-.004,B.lomo],[-.10,.090,-.006,B.lomo],[-.30,.046,.004,B.lomo]], panza: B.blanco, cola: [-.26,-.58,.07], cCola: B.lomo,
    ala: [[.05,.17,-.15],[.24,.20,-.15],[.46,.21,-.11],[.68,.12,-.12],[.86,.01,-.16],[1,-.12,-.20]], muneca: .46, bate: [.60,.42,.06,.5],
    arriba: () => B.lomo, abajo: () => B.negro },
  // EL CAUQUEN: el macho blanco con las plumas de vuelo negras; la hembra canela. Alas anchas, vuelan en V
  cauquen: { cuerpo: [[.54,.010,.01,B.negro],[.47,.024,.01,B.negro],[.43,.050,.014,B.blanco],[.36,.050,.014,B.blanco],[.26,.044,.010,B.blanco],[.16,.074,.002,B.blanco],[.0,.108,-.008,B.gris],[-.18,.092,-.004,B.gris],[-.32,.042,.006,B.negro]], cola: [-.27,-.45,.09], cCola: B.negro,
    ala: [[.05,.18,-.17],[.24,.22,-.16],[.46,.23,-.11],[.68,.13,-.13],[.86,.0,-.18],[1,-.14,-.22]], muneca: .46, bate: [.60,.44,.10,.5],
    arriba: (s, z) => (s > .56 || z > .74 ? B.negro : z > .56 ? B.verde : B.blanco), abajo: (s, z) => (s > .60 || z > .80 ? B.negro : B.blanco) },
  // EL AVION LEJANO: un reactor de alas en flecha, muy alto (nada que ver con los aviones del juego)
  reactor: { fijo: true, cuerpo: [[1.02,.030,.0,B.chapa],[.92,.085,.0,B.chapa],[.76,.110,.0,B.chapa],[.40,.112,.0,B.chapa],[-.20,.112,.0,B.chapa],[-.62,.090,.012,B.chapa],[-.98,.040,.03,B.chapa]], cola: [-.70,-1.0,.36], cCola: B.chapa2, deriva: [-.62,-1.02,.36],
    ala: [[.05,.38,-.18],[.34,.18,-.26],[.66,-.06,-.38],[1,-.34,-.62]], muneca: .5, planea: [.05,.0],
    arriba: () => B.chapa2, abajo: () => B.chapa2 },
};
AVES.cauquena = { ...AVES.cauquen, cuerpo: AVES.cauquen.cuerpo.map(e => [e[0], e[1], e[2], e[3] === B.blanco ? B.canela : e[3] === B.gris ? B.pardo : e[3]]) };

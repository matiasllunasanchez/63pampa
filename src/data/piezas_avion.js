// LAS PARTES DE CADA AVION (23/12, el autor: "quizas cada avion deberia tener sus partes?"). Por donde se corta la malla 3D que el juego ya trae
// (assets/mallas/<clave>.js, del mismo modelo de Blender que las hojas) y como cae cada pedazo. Solo datos.
//   medidas en metros, en el espacio de la malla: x a la derecha, y arriba, la trompa hacia -z
//   xa: donde nace el ala · za: desde donde hay ala · zm: la trompa se corta aca · zc: la cola se corta aca · yd, zd: la deriva, de ahi para arriba y para atras
export const CORTES = {
  sky: { xa: 1.15, za: -0.9, zm: -1.5, zc: 2.3, yd: 0.82, zd: 2.0, span: 4.18 },
  supere: { xa: 1.10, za: -2.2, zm: -2.4, zc: 2.4, yd: 0.80, zd: 1.0, span: 4.02 },
  dagger: { xa: 1.10, za: -2.4, zm: -2.4, zc: 2.6, yd: 0.78, zd: 2.1, span: 4.92 },
};
CORTES.a4q = CORTES.a4c = CORTES.sky;
export const FAMILIA = { 'a4-skyhawk': 'sky', a4q: 'a4q', 'a4c-skyhawk': 'a4c', 'super-etendard': 'supere', 'iai-dagger': 'dagger' };
// COMO CAE CADA UNA. `plano`: cuanto la frena el aire de cara (una chapa grande planea y se hamaca; un tubo, casi nada) · `aire`: lo que frena siempre ·
// `rebote`, `roce`: contra el piso · `hunde`: a que velocidad se va abajo en el agua · `fuego`: cuantos segundos arde · `centro`: su medio, en metros
export const PIEZAS_AV = {
  ala: { plano: 2.6, aire: 0.10, rebote: 0.22, roce: 1.6, hunde: 0.55, fuego: 1.6, gira: 5.5 },
  deriva: { plano: 2.0, aire: 0.14, rebote: 0.28, roce: 1.8, hunde: 0.9, fuego: 0, gira: 7 },
  morro: { plano: 0.25, aire: 0.03, rebote: 0.34, roce: 1.0, hunde: 1.6, fuego: 0, gira: 3.2 },
  centro: { plano: 0.3, aire: 0.06, rebote: 0.26, roce: 1.4, hunde: 1.4, fuego: 9, gira: 2.2 },
  punta: { plano: 0.3, aire: 0.05, rebote: 0.36, roce: 1.0, hunde: 1.4, fuego: 0, gira: 7 },
  cola: { plano: 0.15, aire: 0.02, rebote: 0.30, roce: 0.8, hunde: 2.4, fuego: 9, gira: 3.6 },
};
export const G_PIEZAS = 26;

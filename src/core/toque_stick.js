// EL TOQUE DEL STICK (23/12, el autor: "el joystick de XBOX tiene MUCHISIMA sensibilidad, moverse con el L a los costados hace
// piruetas casi siempre"). Un toque de combo era cruzar la zona muerta (0,35), con el mismo valor para entrar y para salir: volar con
// el stick apenas corrido, o que tiemble ahi, daba un toque por cruce, y dos en 0,28 s son un TONEL. Ahora volar y pedir una pirueta
// son dos cosas: el toque es ir AFUERA de verdad, y no hay otro para ese lado hasta VOLVER cerca del centro.
//   · Cada direccion se rearma sola: girar el stick por el borde (la O del TONEL BARRIL) sigue dando ↓→↑← sin pasar por el centro.
//   · Vale solo el eje que MANDA: un golpe a un costado un poco torcido no mete ademas un ↑ o un ↓.
//   · Con la ZONA MUERTA grande (un mando que deriva) se corren los dos, para que el stick gastado tambien se rearme.
// Puro: no conoce el mando ni las piruetas. El vuelo sigue leyendo la zona muerta de siempre (core/input.js).
export const TOQUE_STICK = { AFUERA: 0.75, VUELVE: 0.3, SOBRE_ZONA: 0.25, BAJO_ZONA: 0.05 };

export function crearToqueStick() {
  const fuera = { l: false, r: false, u: false, d: false };   // ya dio su toque y todavia no volvio
  return {
    fuera,
    /** Una lectura. `x` / `y` crudos (-1..1; +y = abajo), `zona` la ZONA MUERTA. Devuelve los toques nuevos ('l' 'r' 'u' 'd'). */
    lee(x, y, zona = 0.35) {
      const afuera = Math.max(TOQUE_STICK.AFUERA, zona + TOQUE_STICK.SOBRE_ZONA), vuelve = Math.max(TOQUE_STICK.VUELVE, zona - TOQUE_STICK.BAJO_ZONA);
      const cuanto = { l: -x, r: x, u: -y, d: y }, manda = Math.abs(x) >= Math.abs(y) ? 'lr' : 'ud', toques = [];
      for (const k in cuanto) {
        if (fuera[k]) { if (cuanto[k] < vuelve) fuera[k] = false; }
        else if (cuanto[k] >= afuera && manda.includes(k)) { fuera[k] = true; toques.push(k); }
      }
      return toques;
    },
    limpia() { for (const k in fuera) fuera[k] = false; },
  };
}

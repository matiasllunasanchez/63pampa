// LAS CABINAS, UNA POR AVION — GENERADO por tools/blender/armar_cabinas.py, NO EDITAR A MANO.
// En pixeles de mundo (480x270). `anclas`: [x, y, radio] de cada reloj, [x0, y0, x1, y1] de cada ventana (ahi mete su placa
// render/hud.js `enPanel`) y [x, y] del colimador. `capas`: donde va el recorte de lo que se mueve (x, y, w, h) y cuanto mide
// cada cuadro de su hoja (fw x fh, `cols` columnas).
export const CABINAS = {
  sky: { anclas: {"adi": [219, 205, 16.5], "altitud": [177, 205, 13.5], "velocidad": [168, 236, 12.5], "mach": [198, 237, 12.5], "gas": [290, 201, 12.5], "nafta": [318, 204, 11.5], "canon": [277, 238, 11.5], "temp": [302, 230, 11], "salud": [327, 231, 10.5], "chancha": [346, 191, 7.5], "avisos": [166, 166, 314, 184], "zona": [150, 253, 214, 266], "pts": [284, 253, 338, 266], "squad": [121, 192, 145, 236], "rack": [245, 190, 271, 221], "piloto": [367, 190, 395, 234], "radio": [344, 239, 472, 267], "deco": [], "colimador": [240, 98.6]},
    capas: {"palanca": {"x": 232.0, "y": 221.5, "w": 45.5, "h": 48.5, "fw": 91, "fh": 97, "cols": 1}, "acelerador": {"x": 6.5, "y": 175.5, "w": 131.5, "h": 94.5, "fw": 263, "fh": 189, "cols": 3}, "espejo_izq": {"x": 136.5, "y": 29.0, "w": 16.0, "h": 49.5, "fw": 32, "fh": 99, "cols": 1}, "espejo_der": {"x": 327.5, "y": 29.0, "w": 16.0, "h": 49.5, "fw": 32, "fh": 99, "cols": 1}} },
  dagger: { anclas: {"velocidad": [196, 206, 16], "adi": [240, 206, 19], "altitud": [284, 206, 16], "gas": [206, 240, 14], "mach": [274, 240, 14], "nafta": [162, 200, 11.5], "salud": [162, 227, 11.5], "temp": [318, 200, 11.5], "canon": [318, 227, 11.5], "chancha": [306, 253, 8], "radar": [345, 197, 9], "avisos": [166, 165, 314, 183], "zona": [130, 242, 186, 254], "pts": [130, 256, 186, 268], "squad": [120, 190, 145, 238], "rack": [334, 209, 356, 238], "piloto": [367, 194, 395, 238], "radio": [344, 242, 472, 268], "deco": [], "colimador": [240, 98.6]},
    capas: {"palanca": {"x": 232.0, "y": 221.5, "w": 45.5, "h": 48.5, "fw": 91, "fh": 97, "cols": 1}, "acelerador": {"x": 6.5, "y": 175.5, "w": 131.5, "h": 94.5, "fw": 263, "fh": 189, "cols": 3}, "espejo_izq": {"x": 125.0, "y": 32.0, "w": 22.0, "h": 47.5, "fw": 44, "fh": 95, "cols": 1}, "espejo_der": {"x": 333.0, "y": 32.0, "w": 22.0, "h": 47.5, "fw": 44, "fh": 95, "cols": 1}} },
  supere: { anclas: {"adi": [186, 204, 16], "salud": [154, 204, 10.5], "altitud": [166, 236, 12.5], "velocidad": [197, 236, 12.5], "gas": [225, 206, 10.5], "nafta": [251, 206, 10.5], "canon": [268, 237, 10.5], "mach": [294, 239, 12], "chancha": [321, 237, 8], "radar": [303, 198, 20], "avisos": [148, 164, 262, 180], "zona": [124, 253, 186, 266], "pts": [284, 254, 338, 267], "squad": [114, 198, 139, 244], "rack": [344, 192, 364, 224], "piloto": [374, 192, 401, 234], "radio": [346, 242, 472, 268], "deco": [], "colimador": [240, 98.6]},
    capas: {"palanca": {"x": 232.0, "y": 221.5, "w": 45.5, "h": 48.5, "fw": 91, "fh": 97, "cols": 1}, "acelerador": {"x": 6.5, "y": 175.5, "w": 131.5, "h": 94.5, "fw": 263, "fh": 189, "cols": 3}, "espejo_izq": {"x": 114.0, "y": 23.5, "w": 13.5, "h": 54.5, "fw": 27, "fh": 109, "cols": 1}, "espejo_der": {"x": 352.5, "y": 23.5, "w": 13.5, "h": 54.5, "fw": 27, "fh": 109, "cols": 1}} },
};

/** Que cabina usa cada avion: las variantes del Skyhawk comparten la suya y el Mirage la del Dagger; el Neptune, que lleva radar
 *  propio, la del Super Etendard (la del Skyhawk no tiene donde ponerlo). */
export const cabinaDe = key => (key === 'dagger' || key === 'mirage' ? 'dagger' : key === 'supere' || key === 'neptune' ? 'supere' : 'sky');

// LA QUE ESTA PUESTA: los dos objetos son siempre los mismos y cambian por dentro (los leen render/cabina.js y render/hud.js).
export const CABINA_ANCLAS = { ...CABINAS.sky.anclas };
export const CABINA_CAPAS = { ...CABINAS.sky.capas };
export function ponerCabina(cual) {
  for (const [o, n] of [[CABINA_ANCLAS, CABINAS[cual].anclas], [CABINA_CAPAS, CABINAS[cual].capas]]) {
    for (const k in o) delete o[k];
    Object.assign(o, n);
  }
}

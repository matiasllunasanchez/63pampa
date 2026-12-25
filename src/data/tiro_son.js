// LOS SONIDOS DE COMO SALIO LA BOMBA (24/12, el autor: "cree una carpeta llamada bombas en general, aplica a estos casos"). A PRUEBA ("probamos
// como van y sino los sacamos"): todo lo que hay que tocar esta aca.
//   · TIRO_SON_ON = false  los apaga todos y vuelven, tal cual, los de antes.
//   · comentar un renglon de TIRO_SON apaga ese solo: en su lugar suena lo de antes.
// CUANDO: arrancan con el PRIMER cartel ("lo empezaria cuando aparece el IMPACTO o NO IMPACTO"), en el cuadro en que se ve. Cartel que no sale, no
// suena (game.js `tiroDice` y `letrerosVuelo`). El ¡ESTALLÓ! de la que estalla TARDE tiene el suyo, porque recien ahi revienta.
// Suena UN resultado a la vez (systems/audio.js `tiroSuena`).
//   v       el nivel. Medido (ffmpeg ebur128, el pico de 0,4 s, con las perillas de fabrica): la explosion y el Exocet quedan en -23 LUFS, como la radio y
//           ~5 dB sobre la musica; el tanque vacio -26,5; los que no estallan y los errados -28; NO SALIÓ y la atascada -30
//   offset  el archivo trae silencio (o una entrada) adelante: el golpe cae con el cartel
//   bus     el grupo de la mezcla (data/mezcla.js), o sea que perilla del jugador lo mueve
export const TIRO_SON_ON = true;

const D = 'general/bombas/impactos_buque/';
export const TIRO_SON = {
  //                cartel                                archivo
  tiroEstallo:   /* ¡IMPACTÓ! → ¡ESTALLÓ!; la tardia */ { f: [D + 'estados/impacto_estallo.mp3'], v: 0.5, bus: 'enemigo' },
  tiroExocet:    /* ¡IMPACTÓ EL EXOCET!, y el tuyo   */ { f: [D + 'estados/impacto_el_exocet.mp3'], v: 0.78, offset: 1.2, fi: 0.04, bus: 'enemigo' },
  tiroVacio:     /* ¡IMPACTÓ!, el tanque vacio       */ { f: [D + 'estados/impacto_tanque_vacio.mp3'], v: 0.2, offset: 0.28, fi: 0.02, bus: 'enemigo' },
  tiroVacio2:    /* ...y con ese, el hueco del tanque */ { f: [D + 'estados/tanque_vacio.mp3'], v: 0.33, offset: 0.07, bus: 'enemigo' },
  tiroNoEstallo: /* ¡IMPACTÓ! → ¡NO ESTALLÓ!         */ { f: [D + 'estados/impacto_no_estallo.mp3'], v: 0.38, bus: 'enemigo' },
  tiroErro:      /* ¡LE ERRASTE!                     */ { f: [D + 'estados/no_impacto_le_erraste.mp3'], v: 0.31, bus: 'enemigo' },
  tiroNoImpacto: /* ¡NO IMPACTÓ!                     */ { f: [D + 'estados/no_impacto_no_impacto.mp3'], v: 0.59, offset: 0.24, bus: 'enemigo' },
  tiroNoSalio:   /* ¡NO SALIÓ!                       */ { f: [D + 'estados/no_impacto_no_salio.mp3'], v: 0.5, bus: 'enemigo' },
  tiroAtascada:  /* BOMBA ATASCADA                   */ { f: [D + 'estados/no_impacto_bomba_atascada.mp3'], v: 0.98, bus: 'combate' },
  // el golpe contra el casco de la que no estalla, junto con ¡IMPACTÓ! (solo buques; dos de cada uno, por turno)
  cascoDentro1:  { f: [D + 'impacto_quedo_dentro.mp3'], v: 1, offset: 0.05, bus: 'enemigo' },
  cascoDentro2:  { f: [D + 'impacto_quedo_dentro_2.mp3'], v: 0.24, bus: 'enemigo' },
  cascoPaso1:    { f: [D + 'impacto_paso_largo.mp3'], v: 0.46, offset: 0.27, bus: 'enemigo' },
  cascoPaso2:    { f: [D + 'impacto_paso_largo_2.mp3'], v: 0.34, bus: 'enemigo' },
};

/** Los que suenan JUNTOS, en el mismo golpe (24/12, el autor, del tanque vacio: "Sumalos al tanque"). Cada uno se saca por separado, comentando su
 *  renglon; el nivel de cada uno ya cuenta que van sumados. */
export const TIRO_JUNTOS = { tiroVacio: ['tiroVacio2'] };

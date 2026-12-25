// TEXTOS del juego, por idioma. Datos puros: no importa nada ni toca estado.
// Agregar un idioma = agregar una clave de primer nivel; T() cae al español si falta una clave.
// ---------- i18n: TODOS los textos visibles, mapeables a otros idiomas ----------
// Para agregar un idioma: copia el bloque 'es', traduci cada valor (deja las llaves y los {n}
// intactos) y agregalo con su codigo ISO 639-1 (ej. 'pt', 'fr'). Nada de texto suelto en el resto
// del codigo: todo pasa por T('clave') / L().facts.
// El idioma se resuelve en orden: ?lang=xx en la URL · localStorage 'rasante_lang' · navegador · 'es'.
// Empaquetado Windows/Steam: el launcher puede fijar el idioma con ?lang=xx o localStorage 'rasante_lang'.
export const STRINGS = {
  es: {
    langName: 'Español',
    pageHeader: '■ <b>RASANTE</b> · Atlántico Sur, 1982 · Batalla por Malvinas',
    pageFooter: 'Mano izquierda: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> vuelan (W subir · A D esquivar · S picada) &nbsp;·&nbsp; <kbd>Q</kbd><kbd>E</kbd>: rolar &nbsp;·&nbsp; <kbd>R</kbd><kbd>F</kbd>: potencia &nbsp;·&nbsp; <kbd>SHIFT</kbd> izq: poscombustión &nbsp;·&nbsp; <kbd>ESPACIO</kbd>: cañón (apuntando, suelta el arma secundaria) &nbsp;·&nbsp; <kbd>Z</kbd>: freno · <kbd>X</kbd>: concentración · <kbd>C</kbd>: chafitas · <kbd>G</kbd>: radar · <kbd>V</kbd>: acertar rasante &nbsp;·&nbsp; <kbd>1</kbd><kbd>2</kbd>: tanques o bomba · <kbd>3</kbd>: la Chancha<br>Mano derecha: <kbd>←</kbd><kbd>→</kbd> rolar · <kbd>↑</kbd> mirar arriba · mantener <kbd>↓</kbd>: apuntar el arma secundaria &nbsp;·&nbsp; numpad <kbd>8</kbd> cambiar secundario · <kbd>6</kbd> la Chancha · <kbd>2</kbd> cambio de piloto · <kbd>4</kbd> freno &nbsp;·&nbsp; mantener <kbd>←</kbd>+<kbd>→</kbd> (o <kbd>Q</kbd>+<kbd>E</kbd>): eyección<br><kbd>ESC</kbd>: pausa · <kbd>N</kbd>: música · Con la mano en el <kbd>MOUSE</kbd> (se prende solo al moverlo; las flechas vuelven al teclado): mover = la mira · clic izq cañón · mantener clic der: apuntar, y con clic izq se suelta · ruedita: potencia, y su clic elige el arma<br>Joystick (PlayStation o Xbox): stick izq vuela · stick der rola y mira · L2/LT mantenido: apuntar el arma secundaria · R2/RT cañón (con L2/LT, la suelta) · L1/LB poscombustión · R1/RB concentración · cruceta ▲ ▼ potencia · cruceta ►: elegir el arma (mantenida + stick der) · □/X freno · ◯/B chafitas · ✕/A acertar rasante · △/Y radar, si tiene · SELECT el Hércules · cruceta ◄ prepara la eyección (5 s) y ▲ eyecta (en las islas) · cruceta ◄ en POR LA PATRIA y CICLO: los que tienen fallas van a reparar · START pausa<br>Táctil: arrastrá a la izquierda para volar · derecha arriba: fuego · derecha abajo: poscombustión<br>La poscombustión quema combustible.',
    aria: 'Juego Rasante: WASD para volar, flechas para rolar y mirar, X dispara, Shift poscombustión',
    death_land: 'Chocaste el terreno', death_sea: 'Impactaste el mar',
    death_pared: 'Te comiste la ladera',
    death_barrera: 'El callejón estaba cerrado',
    // EL FILO (PLAN_MISION_CINCO_FASES §11.3): te subiste de la banda y el radar te completo.
    death_pintado: 'Te vieron subir',
    // EL ATERRIZAJE (PLAN_MISION_CINCO_FASES §4)
    land_call: 'CORTA FINAL', land_gear_down: 'TREN ABAJO', land_gear_up: 'TREN ARRIBA',
    land_perfecto: 'TOMA DE MANUAL', land_ok: 'EN CASA', land_mal: 'LLEGASTE, Y ES LO QUE IMPORTA',
    res_land: 'ATERRIZAJE',
    land_hud_spd: 'VEL', land_hud_vy: 'DESC', land_hud_gear: 'TREN',
    land_hud_si: 'ABAJO', land_hud_no: 'ARRIBA',
    land_gear_hint: '[T] SACAR EL TREN',
    // EL AVISO DEL FILO (PLAN_MISION_CINCO_FASES §11.2). Lo dice PUMA y no Condor a proposito:
    // el que va adelante ve la costa antes que vos, y esa es la razon de que haya alguien mas
    // volando. El prefijo 'PUMA:' es lo que le pone cara — asi lee la caja de radio.
    // CADA ETAPA DEL MAPA, MARCADA POR UNA LINEA. Y el reparto de QUIEN habla no es adorno: es la
    // mecanica del silencio contada sin un solo cartel. Hasta el descenso habla PUMA —el escuadron,
    // que va con vos—; del descenso al blanco habla solo CONDOR, que es tierra y no esta en riesgo;
    // y en la vuelta PUMA vuelve. El jugador no tiene que entender la regla: la escucha.
    fase_salida: 'PUMA: Plata Fiel, en ruta. Nos queda mar por delante.',
    fase_filo: 'PUMA: El radar está cerca. Mantente rasante.',
    fase_crucero: 'PUMA: Arriba y fuera de radar. Acá el avión gasta menos: a cuidar el combustible.',
    fase_libre: 'PUMA: Estamos limpios. Podés subir a respirar.',
    fase_descenso: 'PUMA: Bajamos. De acá en adelante no se habla.',
    // los cortes a negro de la trepada y la bajada (15/10)
    corte_trepada: 'TREPANDO A CRUCERO\n9.000 METROS, FUERA DE RADAR',
    corte_bajada: 'A 200 KM DEL BLANCO\nBAJAMOS AL RAS DEL AGUA',
    // el radar propio (15/10)
    radar_on: 'RADAR PRENDIDO', radar_on_sub: 'TE ESTÁN ESCUCHANDO', radar_eco: '¡BLANCO EN PANTALLA!', radar_eco_aereo: '¡HARRIER EN PANTALLA!',
    radar_sin: 'RADAR SIN CARGA', radar_falla: 'FALLÓ EL RADAR', radar_falla_sub: 'ESPERÁ QUE RECARGUE', radar_bajo: 'EL HORIZONTE LO TAPA', radar_bajo_sub: 'SUBÍ PARA VERLO',
    // LOS MODOS SUELTOS (data/modos_sueltos.js, 16/10)
    fichaAvion: 'Ficha del avión',
    difAtras: 'Volver a elegir avión',
    // EL ARRANQUE (render/arranque.js), la CARGA (render/carga.js) y la TARJETA (render/screens.js), 16/10
    bios_rom: 'BIOS ROM  {v}', bios_maq: 'MÁQUINA CONFIGURADA POR EL PICHON', bios_cpu: 'CPU  Z80A  4.00 MHZ',
    bios_mem: 'MEMORIA', bios_video: 'VIDEO  CRT 15 KHZ  320X180', bios_sonido: 'SONIDO  YM2203  {n} SONIDOS CARGADOS',
    bios_modelos: 'MODELOS  {n} AVIONES', bios_monedero: 'MONEDERO  1 FICHA = 1 CRÉDITO', bios_config: 'CONFIG.  1 JUGADOR', bios_mandos: 'COMPATIBILIDAD CON MANDOS',
    // (13/12, texto del autor via DEMO) LA BIENVENIDA del autor: render/arranque.js pedirBienvenida
    bienv_hola: 'Gracias por probar RASANTE!', bienv_cuerpo: 'Hola! Soy Mati, el que está detrás del juego.\nRasante todavía está en desarrollo, por ende, es probable que encuentres detalles o cosas sin terminar.\nNo dudes en dejarme tu feedback, me ayuda muchísimo a mejorarlo.\nPodés hacerlo en los foros de Steam o por las redes sociales {ig} {tt} {dc} @malvinas.rasante', bienv_pie: 'CUALQUIER TECLA PARA SEGUIR', bienv_piePad: 'CUALQUIER BOTÓN PARA SEGUIR',
    bios_ns: 'N/S  MATYMUN-0016', bios_ig: 'IG: MALVINAS.RASANTE', bios_carga: 'CARGANDO RASANTE', bios_ficha: 'INSERTE FICHA', bios_jugador: 'JUGADOR', nombre_pide: 'INGRESÁ TU APODO', nombre_pie: 'ENTER PARA CONFIRMAR', nombre_pie_pad: 'Ⓐ ESCRIBIR   Ⓑ BORRAR   START CONFIRMAR', nombre_pie_cambia: 'ENTER CONFIRMAR   ·   ESC VOLVER SIN CAMBIAR', nombre_pie_pad_vuelve: 'Ⓐ ESCRIBIR   Ⓑ VOLVER SIN CAMBIAR   START CONFIRMAR', nombre_volver: 'VOLVER',
    optApodo: 'Apodo', optdApodo: 'El nombre con el que figurás en el ranking. Las marcas ya subidas conservan el apodo anterior hasta que las superes.',
    nombre_borrar: 'BORRAR', nombre_ok: 'LISTO',
    bios_tecla: 'PRESIONE CUALQUIER TECLA', bios_continuar: 'PARA CONTINUAR', bios_credito: 'CRÉDITO 1',
    carga_prog: 'Programa: {n}', tarj_capitulo: 'CAPÍTULO {n}', tarj_linea: 'EN LÍNEA', rot_lqp: 'LO QUE PASÓ',
    vic_titulo: 'CAMPAÑA COMPLETADA', vic_puntaje: 'PUNTAJE  {n}',
    difTitulo: 'Dificultad', difAviones: 'Escuadrilla de {n} aviones', difAvion: 'Un solo avión, una sola oportunidad', sinPuntos: 'FALTAN PUNTOS',
    sinPuntos_sub: 'CUESTA {n}', cicloBlanco: 'NUEVO BLANCO', cicloChill: 'ZONA LIBRE DE RADAR', cicloRadar: 'ZONA DE RADAR', cicloRadarSub: 'SE ACERCA EL BLANCO', ciclo_objetivo: 'OBJETIVO', hud_pts: 'PTS', hud_racha: 'RACHA', hud_aros: 'AROS {n}', hud_vientosKm: '{n} km', vientosFin1: '{t} EN EL AIRE · {km} km · RASANTE {r}', vientosFin2: '{g} ROCES · {p} PIRUETAS · {f} FAUNA CERCA', vientosFinAros: '{n} AROS · +{p}', vientosFinDorados: '{d} DORADOS · MEJOR x{m}',
    destrezaPasa: 'Atravesar', destrezaPasaDesc: 'Pasá por los aros. Ganá puntos.',
    destrezaTiro: 'Disparos', destrezaTiroDesc: 'Destruí los aros. Ganá puntos.',
    destrezaAmbas: 'Mixto', destrezaAmbasDesc: 'Distinguí entre tipos de aros antes de tomar una decisión.',
    destrezaLeyPasa: 'Atravesalo', destrezaLeyTiro: 'Disparale', destrezaLeyAmbos: 'Como quieras', destrezaLeyTit: 'Cada aro, como dice su color',
    vfPuntaje: 'PUNTAJE', vfGrpVuelo: 'VUELO', vfGrpManiobras: 'MANIOBRAS', vfGrpAros: 'AROS', vfAire: 'EN EL AIRE', vfKm: 'KILÓMETROS', vfRasante: 'RASANTE', vfRoces: 'ROCES', vfPiruetas: 'PIRUETAS', vfFauna: 'FAUNA CERCA', vfAros: 'PASADOS', vfDorados: 'DORADOS', vfMejor: 'MEJOR MULT.',
    fase_rasante: 'CONDOR: Plata Fiel, te sigo yo. No contestes.',
    fase_filo2: 'CONDOR: Otro cordón adelante. Abajo, y no respires.',
    fase_blanco: 'CONDOR: Ahí lo tenés. Es tuyo.',
    // CONDOR AVISA LO QUE VIENE, que es lo que hace un radar de tierra: no te cuenta donde estas
    // —eso ya lo sabes— te cuenta que hay adelante. Es la voz util del silencio.
    fase_trafico: 'CONDOR: Plata Fiel, tenés antiaérea adelante. Ojo.',
    fase_cazas: 'CONDOR: Están llegando cazas desde el norte. Ojo.',
    fase_casa: 'PUMA: Ya se ve la costa. Traelo entero.',
    // LAS DOS ZONAS DE LA CHANCHA. El Hercules ORBITA en un punto de la ruta y no te sigue, asi
    // que la radio tiene que decir donde esta — si no, el poder se vuelve un boton sin lugar.
    fase_chancha_ida: 'CHANCHA: Orbito acá arriba. Si vas a cargar, es ahora.',
    fase_chancha_vuelta: 'CHANCHA: Te espero arriba. Si te quedaste corto, subí.',
    // LAS ESTRELLAS DE BUSQUEDA (PLAN_ESTRELLAS_BUSQUEDA §6). Lo narra CONDOR porque es el radar
    // de tierra: el unico que puede saber cuantos te estan buscando.
    // Y NO SE AFIRMA QUE TE CREAN MUERTO — "los perdimos" es lo que la historia sostiene, y es
    // mejor tension: si solo te perdieron, te pueden volver a encontrar.
    est_sube1: 'CONDOR: Te pintaron. Ya saben que estás acá.',
    est_sube2: 'CONDOR: Te están siguiendo. No levantes.',
    est_sube3: 'CONDOR: Mandaron cazas a buscarte. Ojo.',
    est_sube4: 'CONDOR: Son demasiados. Bajá y no subas más.',
    est_baja: 'CONDOR: Parece que los perdimos.',
    est_limpio: 'CONDOR: Te perdieron de vista. Seguí así.',
    // (24/9) venia despues de "los perdimos" y lo contradecia: ahora dice que el peligro sigue, no que te encontraron
    fase_vuelta: 'PUMA: Pegados al agua hasta casa. Todavía nos pueden encontrar.',
    // EL VIRAJE (PLAN_VUELTA_REAL): el escape termino — se rompe el silencio para esto y nada mas
    vir_perdimos: 'PUMA: Los perdimos. Nadie atrás.', vir_casa: 'PUMA: Comencemos la vuelta a casa.',
    death_mast: 'Chocaste una fragata', death_tree: 'Chocaste un árbol', death_helo: 'Colisión con helicóptero',
    death_jet: 'Choque con avión enemigo', death_balloon: 'Globo de barrera', death_radiosonda: 'Globo meteorológico', radioCortada: 'SONDA CORTADA', death_ballena: 'Choque con una ballena', death_orca: 'Choque con una orca',
    death_missile: 'Te alcanzó un misil',
    death_aagun: 'Chocaste con el antiaéreo', death_bldg: 'Te estrellaste contra un puesto británico', death_ship: 'Te estrellaste contra el casco de un buque',
    death_lcu: 'Chocaste una barcaza de desembarco', death_gunfire: 'Te alcanzó el fuego desde tierra',
    tentDown: 'CAMPAMENTO ARRASADO',
    death_bomb: 'Te alcanzó un Sea Slug', death_radar: 'Chocaste un radar móvil',
    death_tower: 'Chocaste una torre de comunicaciones', death_wire: 'Te enganchaste en los cables',
    death_flag: 'Chocaste un mástil', death_depot: 'Te estrellaste contra un depósito',
    death_cliff: 'Te estrellaste contra un acantilado',
    // EL GOLPE NO LETAL SE DICE EN NUMEROS (12/9): `- HP` en el rojo del tablero dice lo mismo
    // que '! DAÑO LEVE !' con cuatro caracteres y sin gritar, y encima no tapa el mundo.
    hitBirds: 'DAÑO LEVE', hitBlast: 'DAÑO LEVE', hitSmall: '! IMPACTO !',
    death_aa: 'La defensa de la barcaza te derribó',
    death_fuel: 'Te quedaste sin combustible sobre el blanco',
    death_seco: 'Te quedaste sin combustible',
    death_exocet: 'Derribaron el Exocet',
    esc_amenaza: '¡ALGO SE LE CRUZA AL EXOCET!',
    // EL AVISO DEL OTRO PILOTO (13/12, el autor: la 1 textual; las demas, propuestas y aprobadas por el)
    esc_aviso1: '¡Hay algo ahí adelante! ¡Abramos fuego!', esc_aviso2: '¡Ojo, viene algo de frente! ¡Fuego!',
    esc_aviso3: '¡Tenemos algo adelante! ¡A tirarle!', esc_aviso4: '¡Atento, que se le cruza algo al misil! ¡Fuego!',
    esc_aviso5: '¡Ahí adelante, ahí! ¡Dale, tirale!',
    // EL ROL DEL A-4C EN LA ESCOLTA (5/12, el autor: "destruir todo lo que venga en frente para despejar el camino al exocet,
    // y servir como carnada"): la radio al empezar, el cartel, y las palabras del medidor de arriba a la derecha
    esc_rol: '¡Despejale el camino al Exocet! Bajá todo lo que se le cruce.',
    esc_rol_t: 'DESPEJÁ EL CAMINO PARA EL EXOCET', esc_rol_s: 'BAJÁ TODO LO QUE SE LE CRUCE',
    esc_libre: 'LIBRE', esc_amz: 'AMENAZA', esc_cebo: '¡TE SIGUE A VOS!',
    esc_fuego: '¡EL PORTAAVIONES NOS TIRA!', esc_cae: '¡TOCARON A UNO!', esc_listo: '¡Le dio! ¡Ahora las bombas!',   // (6/12: despues del Exocet viene la pasada — game.js escPas)
    esc_buque: '¡EL PORTAAVIONES!', esc_buque_sub: 'SUBÍ POR ENCIMA O ABRITE A LA PUNTA',
    death_buque: 'Chocaste el portaaviones',
    // LA EYECCION (PLAN_VUELTA_REAL V6): la mision se pierde igual; el piloto, depende de donde cayo
    death_eyecto_rescate: 'Te quedaste sin combustible. Te eyectaste cerca de la costa y te sacaron del agua',
    death_eyecto_tierra: 'Te quedaste sin combustible. Te eyectaste sobre las islas y caíste entre los tuyos',
    death_eyecto_islas_tierra: 'Te eyectaste sobre las islas y caíste entre los tuyos. El avión se perdió',
    death_eyecto_islas_mar: 'Te eyectaste sobre el mar. En el Atlántico Sur, a pocos grados, no hay quien aguante',
    death_eyecto_salvo_tierra: 'Te eyectaste sobre tierra y te fueron a buscar. El avión se perdió',
    death_eyecto_salvo_mar: 'Te eyectaste sobre el mar y te sacaron del agua a tiempo. El avión se perdió',
    death_eyecto_salvo_seco_tierra: 'Te quedaste sin combustible. Te eyectaste sobre tierra y te fueron a buscar',
    death_eyecto_salvo_seco_mar: 'Te quedaste sin combustible. Te eyectaste sobre el mar y te sacaron del agua a tiempo',
    death_eyecto_mar: 'Te quedaste sin combustible. Te eyectaste en mar abierto y el Atlántico Sur no perdona',
    seco_radio: '{c}: Me estoy quedando sin combustible. Estoy con la reserva, vuelvo.',
    sq_seco: '{c} EN RESERVA — VUELVE A LA BASE',
    sq_seco_cae: '{c} SIN COMBUSTIBLE',
    // SOLTAR TANQUES (PLAN_NAFTA_ALCANCE N5)
    tanques_fuera: 'TANQUES FUERA', tanque_fuera: 'TANQUE CENTRAL FUERA', tanques_nada: 'NO QUEDAN TANQUES',
    tanque_senuelo: '¡SEÑUELO!',
    // LAS CHAFITAS (systems/chapitas.js): asi les dice el Pichon — "son chapitas, pero mas finitas"
    chapitas_fuera: 'CHAFITAS', chapitas_nada: 'SIN CHAFITAS',
    chapitas_toman: '{n} MISIL(ES) DETRÁS DE LA NUBE', chapitas_baja: '¡ABAJO, YA! — BAJÁ DEL RADAR',
    chapitas_quedan: 'QUEDAN {n}', chapitas_senuelo: '¡CHAFITAS!',
    chapitas_sigilo: 'TE PERDIERON', chapitas_sigilo2: 'EN SU RADAR EXPLOTASTE — SIGILO',
    tanques_nafta: 'IBAN CON COMBUSTIBLE: {l} LITROS AL MAR',   // (29/11: en litros, como el reloj de nafta)
    tanques_vel: '+{v}% VELOCIDAD',
    tq_tocado: 'TOCADO',
    // RF-15: la derrota de la PASADA. No te derribaron — se acabo la escuadrilla y el buque
    // seguia ahi. Que la pantalla de fin diga ESO y no "chocaste" es media leccion del modo.
    death_pasada: 'Se acabó la escuadrilla y el buque siguió navegando',
    // LA COLA (PLAN_HARRIERS_PERSECUCION §3). El aviso es HUMANO: lo grita Condor o un Fiel, y a
    // veces no llega (§2 — no habia radar ni RWR). Nada de tonos ni de recuadros de fijado.
    death_caza: 'Te enganchó un Sea Harrier',
    death_sidewinder: 'Te alcanzó un Sidewinder',
    death_aden: 'Te comiste la ráfaga del Harrier',
    // EL SIDEWINDER DE LA COLA (30/9): el disparo, cuando una maniobra lo hizo seguir de largo y
    // cuando la poscombustion con quiebres lo sacudio (`aim9_sacudido`). El "¡QUEBRA!" del momento
    // de maniobrar es `caza_break`, que ahora lo grita el misil.
    radarMalv_harrier: 'Una pareja de Harrier entrando. Ojo.',
    aim9_tira: '¡Sidewinder en la cola, {c}!',
    // (6/12) el aviso de un compañero del escuadron (systems/avisoAim9.js); los del Turco, en tucumano (VOZ_TURCO.md)
    aim9_compa_1: '¡Sidewinder en la cola, {c}!',
    aim9_compa_2: '¡{c}, tenés un misil atrás! ¡Quebrá!',
    aim9_compa_3: '¡Ojo, {c}, te sigue un Sidewinder!',
    aim9_compa_4: '¡Misil a tus seis, {c}! ¡Rompé ya!',
    aim9_turco_1: '¡E ura, {c}! Tenés un misil pegao atrás, ¡quebrá!',
    aim9_turco_2: '¡Misil a la cola, vago! ¡Rompé, rompé!',
    aim9_perdido: '¡Se fue de largo! Lo perdiste.',
    aim9_sacudido: '¡Lo sacudiste! Perdió el blanco.',
    aim9_chocaron: '¡Se dieron entre ellos! ¡Seguí, seguí!',
    aim9_choque_pop: '{n} SIDEWINDER',
    caza_warn: '¡Rápido por la cola, {c}!',
    caza_out: 'Se quedó sin combustible el inglés.',
    caza_break: '¡Quebrá, {c}, quebrá!',
    caza_hit: '¡Le diste! Se va humeando.',
    caza_kill: '¡Lo bajaste!',
    purs_lejos: '¡Cerrá, {c}!',
    purs_cerca: 'Te me vas encima.',
    purs_perdido: 'Perdiste al líder',
    purs_choque: 'Chocaste a tu propio líder',
    purs_banda: 'FORMACIÓN',
    modePersec: 'Persecución',
    modeIslas: 'Sobrevuelo de las islas',
    modeIslasDesc: 'Volá libremente por las islas. 24 de mayo de 1982.',
    modeVientos: 'Vientos del Atlántico',
    modeVientosDesc: 'Disfrutá del vuelo rasante',
    vientosPaz: 'Paz', vientosPazDesc: 'Volá y disfrutá',
    vientosDestreza: 'Destreza', vientosDestrezaDesc: 'Juntá puntos con aros.',
    // CONTRARRELOJ (21/12): la apuesta de aros contra el reloj (render/menus.js drawContrarreloj, render/hud.js)
    modeCR: 'Contrarreloj', modeCRDesc: 'Apostá tus puntos: aros contra el reloj.',
    crTitTiempo: 'Contrarreloj · Tiempo', crTitAros: 'Contrarreloj · Aros',
    cr_60: '1 minuto', cr_120: '2 minutos', cr_180: '3 minutos', crSegDesc: 'Hasta {n} aros.',
    crn_facil: 'Fácil', crn_media: 'Media', crn_dificil: 'Difícil', crn_extrema: 'Extrema', crAros: '{n} aros',
    crnDesc: 'Paga {x}: si llegás, ganás {g}.', crSinPuntos: 'Todavía no tenés puntos para apostar.',
    crOtra: 'Apostar de nuevo', crOtraDesc: 'Elegí otra apuesta.',
    crHojaApuesta: 'La apuesta', crRotCuenta: 'Tus puntos', crRotPones: 'Ponés', crRotTiempo: 'Tiempo', crRotAros: 'Aros',
    crRotPaga: 'Paga', crRotSiLlegas: 'Si llegás', crRotSiNo: 'Si no', crRotPusiste: 'Pusiste',
    crReglas: 'Atravesá o derribá los aros: cada uno cuenta uno. Chocar o abandonar pierde la apuesta.',
    crFalta: 'Te faltan {n} puntos para apostar. Se juntan en Por la Patria, Ciclo de Muerte y el Libro de vuelo.',
    crArriesga: 'Cada apuesta arriesga {n}.',
    crMejores: 'Tus mejores apuestas', crSinMejores: 'Todavía no ganaste ninguna.',
    crFin_ganada: 'Ganaste la apuesta', crFin_tiempo: 'Se acabó el tiempo', crFin_derribo: 'Te derribaron', crFin_abandono: 'Abandonaste',
    crPuntos: 'Puntos', crEntro: 'Entró en tus mejores apuestas: puesto {n}.',
    modePersecDesc: 'Volá de numeral. Mantené la distancia con el líder: él sabe por dónde pasar.',
    purs_releva: '{a} se queda sin combustible. Pegate a {b}.',
    purs_aprieta: 'Cerrá la formación, {c}. Se pone feo.',
    purs_tiron: 'Abro poscombustión. ¡Seguime!',
    purs_pegado: 'Así se vuela de numeral.',
    purs_caido: 'Cayó el líder',
    // SIN NUMERO (12/9): los dos avisaban con el multiplicador pegado —RASANTE x15!— y era el
    // mismo numero que se fue del HUD. El aviso queda: lo que subio de nivel se siente igual.
    freeControl: 'CONTROL LIBRE!', rasante: 'RASANTE!', afterburner: 'POSCOMBUSTIÓN!',   // rasante: sin uso desde el 12/9 (lo dice la palabra al lado del avion)
    aimFixed: 'MIRA FIJA', aimFree: 'MIRA LIBRE',
    thrDown: 'PALANCA: ↓ SUBE', thrUp: 'PALANCA: ↑ SUBE',
    // LOS CARTELES DE LA CAJA DE SALUD (19/11): que te pego, en corto (render/hud.js drawAvisosCaja)
    golpe_fusil: 'FUSILERÍA', golpe_generico: 'GOLPE', golpe_onda: 'ONDA EXPANSIVA', golpe_birds: 'PÁJAROS', golpe_bird: 'PÁJAROS', golpe_ola: 'OLA',
    golpe_sea: 'AGUA', golpe_land: 'TERRENO', golpe_missile: 'MISIL', golpe_sidewinder: 'SIDEWINDER', golpe_bomb: 'BOMBA',
    golpe_gunfire: 'FUEGO ANTIAÉREO', golpe_aa: 'ANTIAÉREA', golpe_caza: 'SEA HARRIER', golpe_aden: 'CAÑÓN ADEN',
    golpe_mast: 'MÁSTIL', golpe_palos: 'MÁSTILES', golpe_popa: 'BUQUE', golpe_balloon: 'GLOBO', golpe_ballena: 'BALLENA', golpe_delfin: 'DELFÍN', golpe_tonina: 'TONINA', golpe_albatros: 'ALBATROS', golpe_jet: 'AVIÓN',
    golpe_helo: 'HELICÓPTERO', golpe_seadart: 'SEA DART', golpe_seawolf: 'SEA WOLF', golpe_seacat: 'SEA CAT', golpe_estallido: 'EXPLOSIÓN', golpe_lcu: 'LANCHA', golpe_tower: 'TORRE', golpe_buque: 'BUQUE', golpe_tree: 'ÁRBOL', golpe_wire: 'CABLES', golpe_cliff: 'ACANTILADO', golpe_pared: 'LADERA',
    scrape: '¡PELIGRO!', scrapeSub: 'BAJA ALTURA', altBaja: 'ALTURA BAJA',
    // dodgeMissile: sin uso desde el 12/9 — el misil que pasa de largo ya no pone cartel.
    pickFuel: '+COMB', dodgeMissile: 'ESQUIVADO',
    takeoffTitle: 'DESPEGUE · PUERTO ARGENTINO · BASE AÉREA MILITAR MALVINAS', takeoffWord: 'DESPEGUE', rotFecha: 'FECHA', rotHora: 'HORA ', rotLugar: 'LUGAR',
    takeoffHeading: 'rumbo al estrecho de San Carlos',
    takeoffControl: 'TOMÁS EL CONTROL DEL AVIÓN EN', takeoffAuto: 'PILOTO AUTOMÁTICO', takeoffSuelto: 'RUMBO A MALVINAS',
    hud_best: 'MEJOR {n}', kmh: ' KM/H', turboTag: ' POSCOMBUSTIÓN', alt: ' M',
    windWarn: '~ VIENTO EN CONTRA ~', radar: '! RADAR !', vaFuerte: 'VIENTO FUERTE', vaCorr: 'CORRENTADA', vaFrente: 'VIENTO EN CONTRA', vaRayo: 'DESCARGA', vaRayoAlti: 'DESCARGA · ALTÍMETRO',
    fogIn: 'BANCO DE NIEBLA',
    fogHud: 'NIEBLA',
    radarLock: '! TE DETECTÓ EL RADAR !', radarLock2: 'TE DISPARAN DESDE EL BUQUE', radarLockIslas: 'TE DISPARAN', pauseMapa: 'Mapa', mapaAqui: 'ESTÁS ACÁ', mapaAlt: 'ALTURA {a} m · SUELO {s} m', mapaRumbo: 'RUMBO {r}°', mapaCerca: 'CERCA: {n} ({d} km)', mapaObjetivo: 'OBJETIVO', mapaCursor: 'CURSOR', mapaTeclas1: 'FLECHAS · STICK · MOUSE  CURSOR', mapaTeclas2: 'ENTER · ✕ · CLICK  MARCAR OBJETIVO', mapaTeclas3: 'Q E · L1 R1  SALTAR DE PUNTO', mapaTeclas4: 'I · △ · CLICK DER. · RUEDITA  IR AHÍ', mapaTeclas5: 'SUPR · ▢  BORRAR · ESC  VOLVER', mapaTeclasIr: 'CLICK · ENTER · ✕  IR AHÍ', mapaTeclasVolver: 'ESC · ◯  VOLVER', mapaGuiaAca: 'MARCÁ ACÁ', mapaGuia: 'LLEVÁ EL CURSOR A LA BASE (Q E · L1 R1 SALTAN) Y MARCALA: ENTER · ✕ · CLICK', mapaBuque: 'BUQUE SIN IDENTIFICAR', mapaPunto: 'PUNTO', mapaMarca: 'TU OBJETIVO', mapaMarcaPunto: 'PUNTO MARCADO', islasMarcado: 'OBJETIVO MARCADO', islasBombaFuera: 'BOMBA FUERA', islasMarcaBorrada: 'OBJETIVO BORRADO', islasCargando: 'CARGANDO LAS ISLAS', islasSinNafta: 'SIN COMBUSTIBLE', man_vuelta_arriba: 'MEDIA VUELTA POR ARRIBA', man_vuelta_abajo: 'MEDIA VUELTA POR ABAJO', man_vertical_arriba: 'VERTICAL', man_vertical_abajo: 'PICADA VERTICAL', busq_zona: 'ZONA DE BÚSQUEDA', busq_informa_sub: 'MANTENÉ EL RADAR PRENDIDO ADENTRO DE LA CÚPULA', busq_informa: 'INFORMANDO POSICIÓN {p}%', busq_volve_humo_sub: 'LA BRÚJULA MARCA DÓNDE ESTÁ', busq_volve_humo: 'VOLVÉ A LA CÚPULA', busq_subi_sub: 'SIN SALIR DE LA CÚPULA AZUL', busq_subi: 'SUBÍ PASANDO LAS NUBES (260 m)', busq_seguir_sub: 'AL LADO DE ALGUNAS HAY BALSAS', busq_seguir: 'SEGUÍ LAS BENGALAS Y PRENDÉ EL RADAR CERCA', busq_grupo_marcado_sub: 'SEGUÍ LAS BENGALAS: HAY MÁS BALSAS', busq_grupo_marcado: 'POSICIÓN INFORMADA', busq_grupo_sub: 'MARCALAS CON HUMO ADENTRO DE LA CÚPULA AZUL', busq_grupo: '¡BALSAS A LAS {h}!', zona_encontrada: 'ENCONTRASTE LA ZONA DEL HUNDIMIENTO', busq_humo_marca: 'EL HUMO', busq_informa_grande: 'INFORMANDO POSICIÓN', busq_informado: 'POSICIÓN INFORMADA', busq_prende_radar: 'PRENDÉ EL RADAR', busq_contador: 'BALSAS', busq_nafta: 'COMBUSTIBLE JUSTO', busq_nafta_sub: 'TERMINÁ LA BÚSQUEDA: SIN COMBUSTIBLE EL NEPTUNE CAE', estanteHumo: 'HUMO', estanteTanques: 'TANQUES', ruedaTitulo: 'ARMA SECUNDARIA', ruedaNada: 'VACÍO', ruedaSinBomba: 'SIN BOMBA', ruedaDesc_mk17: 'LA BOMBOLA: DIFÍCIL DE ACERTAR Y ESTALLAR, PERO ES LO QUE TENEMOS', ruedaDesc_brp: 'CASI NO FALLA', ruedaDesc_snakeye: 'ARMA AL TOQUE · ROMPE POCO', ruedaDesc_tanque: 'MENOS COMBUSTIBLE, MÁS VELOCIDAD MÁXIMA', ruedaDesc_exocet: 'ANTIBUQUE · DE LEJOS', estanteSec: 'SECUNDARIA', estanteSinPrep: 'SIN PREPARAR', estanteVacio: 'VACÍO', estanteBomba: 'BOMBA', busq_balsas_marca: 'LAS BALSAS', tienda_titulo: 'Tienda', concLinea: 'EN TU LÍNEA', tiendaLejos: 'Solo en Puerto Argentino', tiendaNuevas: 'Hay cartas nuevas', tiendaVacia: 'No quedan cartas. Volá un rato y vuelven.', tiendaCargado: 'Combustible y bombas cargadas', tienda_sub: 'BAM Malvinas · Combustible y bombas cargadas · Comprá con tus puntos', tienda_puntos: 'Puntos: {n}', tienda_precio: 'Precio: {n}', tienda_hint: '◄ ►  Elegir   ·   ENTER  Comprar   ·   ESC  Volver a la pista', tienda_hintPad: '◄ ►  Elegir   ·   ✕  Comprar   ·   ◯  Volver a la pista', tiendaFalta: 'No tenés los puntos suficientes', tiendaComprada: '-{n} puntos', islasPuntos: 'PUNTOS', islasLeDiste: 'LE DISTE A {n}', islasCasiA: 'CAYÓ AL AGUA, AL LADO DE {n}', islasGolpe_balas: 'RASGUÑOS EN EL CASCO', islasGolpe_rebota: 'REBOTÓ EN LA CUBIERTA · NO PERFORÓ', islasGolpe_atraviesa: 'LO ATRAVESÓ SIN ESTALLAR', islasGolpe_queda: 'QUEDÓ ADENTRO SIN ESTALLAR', islasGolpe_detona: '¡ESTALLÓ!', islasGolpe_exocet: 'EL EXOCET LE PEGÓ', islasGolpe_exocet_hunde: '¡EL EXOCET LO HUNDE!', islasEraNuestro: '¡ERA NUESTRO!', islasHundido: '{n} SE HUNDE', islasFuegoAmigo: '¡FUEGO AMIGO!', islasFuegoAmigoSub: 'ERA {n}', islasExoPerdido: 'EL EXOCET SE PERDIÓ', islasExoPerdidoSub: 'MAL CARGADO: SE FUE AL MAR', islasEyectado: 'EYECTADO', rasDelta: 'AL RAS NO', rasDeltaSub: 'EL ALA DELTA PIERDE ENERGÍA EN GIRO CERRADO: SUBÍ', eyecPremio_neutral: 'ZONA NEUTRAL · +{n} PUNTOS', eyecPremio_arg: 'ENTRE LOS NUESTROS · +{n} PUNTOS', islasTrabada: 'LA BOMBA NO SALIÓ', islasTrabadaSub: 'TRABADA EN EL SOPORTE · VOLVÉ A INTENTAR', busq_entra: 'ZONA DE BÚSQUEDA', zona_aviso: 'ZONAS DE BÚSQUEDA', zona_aviso_sub: 'EN CADA ZONA ? SUBÍ Y PRENDÉ EL RADAR: MÁS ALTO, MÁS LEJOS VE', zona_barre: 'BARRIENDO LA ZONA', zona_barre_sub: 'MÁS ALTO, MÁS CHANCE DE CONTACTO', zona_barre_bajo: 'AL RAS NO VE NADA: SUBÍ', zona_barre_nube: 'EN LAS NUBES NO VE: BAJÁ HASTA DEBAJO DE ELLAS', zona_vacia: 'SIN CONTACTO', zona_vacia_sub: 'LA ZONA ESTÁ VACÍA · SEGUÍ A LA PRÓXIMA', zona_ultima: 'ÚLTIMA ZONA DE BÚSQUEDA', zona_ultima_vuelta: 'SIN CONTACTO ACÁ, DAMOS LA VUELTA UNA VEZ', zona_ultima_pierde: 'SIN CONTACTO ACÁ, SE PIERDE LA MISIÓN', zona_vuelta: 'SIN CONTACTO: DAMOS LA VUELTA', zona_vuelta_sub: 'VOLVEMOS HACIA RÍO GRANDE POR LAS ZONAS QUE FALTAN', zona_deducida: 'ES LA QUE QUEDA', zona_deducida_sub: 'LAS DEMÁS ESTABAN VACÍAS: VAMOS PARA ALLÁ', zona_contacto: 'CONTACTO EN LA ZONA', zona_contacto_sub: 'ENTRÁ: SEGUÍ LAS BENGALAS Y PRENDÉ EL RADAR', busq_entra_sub: 'VOLÁ BAJO LAS NUBES · EL COMBUSTIBLE Y LAS BENGALAS SON CONTADOS', busq_mancha_buscar: 'BUSCÁ LA MANCHA', busq_mancha_buscar_sub: 'SEGUÍ LAS BENGALAS Y PRENDÉ EL RADAR CERCA DE CADA UNA', busq_mancha_radar: 'CONTACTO: MANCHA DE ACEITE', busq_beng_vacia: 'POR ACÁ NO ESTÁN', busq_beng_vacia_sub: 'VAMOS A LA SIGUIENTE BENGALA', busq_beng_barre: 'BARRIENDO LA BENGALA', busq_ind_espuma: 'ESPUMA', busq_ind_restos: 'MADERAS', busq_ind_cajon: 'UN CAJÓN', busq_ind_bidon: 'UN BIDÓN', busq_ind_algas: 'ALGAS', busq_ind_lobos: 'LOBOS MARINOS', busq_nada: 'NO SON ELLOS', busq_mancha: 'MANCHA DE ACEITE', busq_mancha_sub: 'SE CORRE AL SUDESTE: LAS BALSAS DERIVAN PARA ALLÁ', busq_balsas_buscar: 'SEGUÍ LA MANCHA AL SUDESTE', busq_balsas_buscar_sub: 'LAS BALSAS ESTÁN MÁS ALLÁ DE LA PUNTA', busq_balsas: '¡BALSA A LAS {h}!', busq_balsas_sub: 'MARCALAS CON HUMO ANTES DE PERDERLAS', busq_marcar: 'LANZÁ LA BENGALA DE HUMO COMO UNA BOMBA', busq_marcar_sub: 'ADENTRO DE LA CÚPULA AZUL · QUEDAN {n}', busq_perdidas: 'LAS PERDISTE', busq_perdidas_sub: 'DERIVARON: VOLVÉ A BUSCARLAS AL SUDESTE', busq_humo_ok: 'HUMO SOBRE LAS BALSAS', busq_humo_lejos: 'HUMO LEJOS DE LAS BALSAS', busq_humo_sub: 'QUEDAN {n}', busq_sin_humo: 'SIN MARCADORES', busq_marcadas: 'BALSAS MARCADAS', busq_marcadas_sub: 'SUBÍ PASANDO LAS NUBES SIN SALIR DE LA CÚPULA E INFORMÁ CON EL RADAR', busq_circulos: 'SUBÍ SOBRE EL HUMO Y PRENDÉ EL RADAR', busq_circulos_sub: 'ARRIBA DE 260 m, CERCA DEL HUMO · {p}%', busq_tomadas: 'EL DESTRUCTOR TE TOMÓ', busq_tomadas_sub: 'LOS DESTRUCTORES VAN PARA LAS BALSAS', busq_barrer: 'BARRE LA ZONA BAJO LAS NUBES', busq_barrer_sub: 'SECTORES {n} DE 8', busq_barrido: 'ZONA BARRIDA', busq_barrido_sub: 'NI UN INDICIO · VOLVÉ A RÍO GRANDE', busq_fuera: 'TE SALISTE DE LA ZONA', busq_fuera_sub: 'SEGUÍ LA BRÚJULA', pauseClima: 'Clima: < {n} >', frioArranque: 'ARRANQUE EN FRÍO', islasClima: '{n}', islasClimaSub: 'VIENTO DEL OESTE {v} NUDOS · {t} °C', islasHielo: 'ENGELAMIENTO', islasHieloSub: 'HIELO EN LAS ALAS: BUSCÁ AIRE MÁS CALIENTE', islasEyectando: 'EYECCIÓN', islasEncima: 'HARRIERS ENCIMA', islasEncimaSub: 'ROMPÉ: TE BUSCAN LA COLA', islasBajado: 'HARRIER DERRIBADO', islasZonaGb: 'RADAR BRITÁNICO', islasZonaGbSub: 'VOLÁ BAJO: TE VEN ARRIBA DE 20 m', islasZonaArg: 'ZONA DE RADAR ARGENTINO', islasSeVan: 'SE VAN LOS HARRIERS', islasSeVanSub: 'NO SE METEN BAJO NUESTROS ANTIAÉREOS', islasVienen: 'HARRIERS EN CAMINO', islasVienenSub: 'TE VIO EL RADAR · A {d} km', islasTeVe: 'TE VE EL RADAR', islasTeVeSub: 'BAJÁ: EL RELIEVE TE TAPA', islasEyectate: 'EYECTATE', islasEyecArma: 'EYECCIÓN LISTA', eyecCorto: 'EYECCIÓN', islasEyecArmaSub: 'ARRIBA: EYECTAR', penaMuerte: '-{n} PUNTOS', eyecArr: 'PILOTO A SALVO · +{n} PUNTOS', eyecArrFin: 'PILOTOS EYECTADOS x{c}  +{n}', exo_pil: 'VOLÁ EL EXOCET', exo_pil_sub: 'PEGALE AL BUQUE', exo_z_proa: 'PROA', exo_z_puente: 'PUENTE', exo_z_maquinas: 'MÁQUINAS', exo_z_popa: 'POPA', exo_justo: '¡EN EL BLANCO!', exo_media: 'LE DISTE AL CASCO · MITAD DE PUNTOS', exo_erro: 'EL EXOCET ERRÓ', exo_techo: 'MUY ALTO: EL RADAR DEL BUQUE TE VE', obj_fijado: 'OBJETIVO FIJADO', rse_jet: 'CAZA', rse_helo: 'HELICÓPTERO', rse_lcu: 'LANCHA', rse_aatruck: 'CAMIÓN AA', rse_mast: 'FRAGATA', rse_aa: 'ANTIAÉREO', rse_manpad: 'MISIL PORTÁTIL', rse_radar: 'RADAR', rse_depot: 'DEPÓSITO', rse_fuel: 'COMBUSTIBLE', rse_tent: 'CARPA', rse_bldg: 'EDIFICIO', rse_trench: 'TRINCHERA', rse_tower: 'TORRE', rse_balloon: 'GLOBO', rse_m: 'MISIL', rse_m_wolf: 'SEA WOLF', rse_m_dart: 'SEA DART', rse_m_cat: 'SEA CAT', rse_m_aden: 'ADEN', eyecPuntosOk: 'TE EYECTASTE · PUNTOS A SALVO', islasObjetivo: 'OBJETIVO: BASE COSTERA', islasObjetivoCorto: 'BASE COSTERA', islasObjetivoSub: 'SEGUÍ LA BRÚJULA', islasObjDestruido: 'OBJETIVO DESTRUIDO', islasObjDestruidoSub: 'MISIÓN CUMPLIDA',
    radarWave: '! OLEADA x{n} !',
    sq_down: '{c} DERRIBADO', sq_derribado: 'DERRIBADO', mt_elimUn: 'TE ELIMINÓ UN', mt_elimUna: 'TE ELIMINÓ UNA', mt_elimEl: 'TE ELIMINÓ EL', mt_elimLa: 'TE ELIMINÓ LA',
    mt_chocUn: 'CHOCASTE CON UN', mt_chocUna: 'CHOCASTE CON UNA', mt_chocEl: 'CHOCASTE CON EL', mt_chocLos: 'CHOCASTE CON LOS',
    mt_estr: 'TE ESTRELLASTE CONTRA', mt_estrUn: 'TE ESTRELLASTE CON UN', mt_estrUna: 'TE ESTRELLASTE CON UNA', mt_estrEl: 'TE ESTRELLASTE CON EL', mt_estrLa: 'TE ESTRELLASTE CON LA',
    mt_sin: 'TE QUEDASTE SIN',
    mg_missile: 'MISIL', mg_sidewinder: 'SIDEWINDER', mg_seadart: 'SEA DART', mg_seawolf: 'SEA WOLF', mg_seacat: 'SEA CAT', mg_seaslug: 'SEA SLUG',
    mg_caza: 'SEA HARRIER', mg_aden: 'CAÑÓN ADEN', mg_gunfire: 'FUEGO ANTIAÉREO', mg_c45: 'CAÑÓN DE 4,5"', mg_aa: 'ANTIAÉREA', mg_popa: 'ARTILLERÍA DE POPA',
    mg_estallido: 'EXPLOSIÓN', mg_onda: 'ONDA EXPANSIVA',
    mg_helo: 'HELICÓPTERO', mg_jet: 'HARRIER', mg_balloon: 'GLOBO DE BARRERA', mg_radiosonda: 'GLOBO METEOROLÓGICO', mg_ship: 'BUQUE',
    mg_aagun: 'ANTIAÉREO', mg_bldg: 'PUESTO BRITÁNICO', mg_radar: 'RADAR MÓVIL', mg_flag: 'MÁSTIL', mg_depot: 'DEPÓSITO', mg_tree: 'ÁRBOL',
    mg_ballena: 'BALLENA', mg_orca: 'ORCA', mg_fragata: 'FRAGATA', mg_lcu: 'BARCAZA', mg_tower: 'TORRE', mg_portaaviones: 'PORTAAVIONES',
    mg_estrellaste: 'TE ESTRELLASTE', mg_oerlikon: 'OERLIKON 20 MM', mg_bofors: 'BOFORS 40 MM', mg_gpmg: 'FUSILERÍA DE CUBIERTA', mg_palos: 'MÁSTILES', mg_wire: 'CABLES', mg_agua: 'EL AGUA', mg_ola: 'OLA', mg_terreno: 'TERRENO',
    mg_cliff: 'ACANTILADO', mg_pared: 'LADERA', mg_combustible: 'COMBUSTIBLE', mg_choque: 'CHOQUE', muerte_eyecto: 'PILOTO EYECTADO · A SALVO', muerte_agua: 'AL AGUA', muerte_suelo: 'CONTRA EL SUELO', muerte_nafta: 'SIN COMBUSTIBLE', muerte_lo: '{c}', muerte_choque: 'CHOQUE CON {c}', muerte_choqueSolo: 'CHOQUE', sq_take: '{c} ASUME EL MANDO', sq_proximo: 'Próximo piloto toma el mando de la escuadrilla', sq_atras: '{c} PASA ATRÁS',
    sq_dmg: '{c} AVERIADO — VUELVE A LA BASE',
    sq_dmg_sub: 'AVERIADO, vuelve a base',
    sq_yours: 'TENÉS EL MANDO!', sq_last: '! ÚLTIMO AVIÓN !',
    sq_spent: '{c} SALE DE LA CORRIDA',
    dead_out: 'FUERA DE COMBATE', dead_rescate: 'RESCATADO',
    bar_fuel: 'COMB', bar_cannon: 'CAÑÓN 20MM', bar_overheat: 'RECALENTADO', su_listo: 'LISTO', su_ubicado: 'UBICADO', su_buscando: 'BUSCANDO', su_sinUbicar: 'SIN UBICAR', su_trabada: 'TRABADA', su_recarga: 'RECARGA', su_poscomb: 'POSCOMB.', su_chafitas: 'CHAFITAS', bar_trabado: 'CAÑÓN TRABADO', bar_fuelLow: 'COMBUSTIBLE BAJO', gas_seco: 'SIN COMBUSTIBLE', ab_sinCarga: 'POSCOMBUSTIÓN SIN CARGA', ab_sinNafta: 'SIN COMBUSTIBLE', ab_rota: 'POSCOMBUSTIÓN ROTA', ab_potencia: 'FALTA POTENCIA',
    ch_rapidoTab: 'DEMASIADO RÁPIDO',
    // (16/12, CH_VEL) EL PILOTO DE LA CHANCHA cuando la pedis demasiado rapido — aprobadas por el autor (16/12), en km/h
    ch_rapido_1: '¡Aflojá, que no te alcanzo! Bajá a {v} km/h.',
    ch_rapido_2: '¿Qué te pensás que soy, Flash? Bajá a {v}.',
    ch_rapido_3: 'Esto es un Hércules, no un Mirage. Ponete en {v} km/h.',
    ch_rapido_4: 'Con ese apuro te cargo el viento nomás. Bajá a {v}.',
    ch_rapido_5: 'Pibe, vuelo con cuatro hélices y la panza llena. {v} km/h o nada.',
    ch_rapido_6: '¿Querés combustible? Frená un poco: {v} km/h.',
    ch_rapido_7: 'Te veo la cola y nada más. Bajá a {v}, que te espero.',
    ch_rapido_8: 'Más despacio, que se me vuela la manguera. {v} km/h.',
     ras_contacto: 'CONTACTO PERDIDO', ras_contactoSub: 'EL RADAR NO TE VE', ras_bono: 'BOMBA RASANTE ×{k}',
    bar_tempo: 'CONCENTRACIÓN', tempoMas: 'CONCENTRACIÓN MÁXIMA', tempoOn: 'CONCENTRACIÓN', tempoOff: 'TIEMPO REAL', tempoReady: '! CONCENTRACIÓN LISTA — [4] !',   // sin uso desde el 12/9: ahora es la lengueta LISTO
    // LA CHANCHA (tecla 5): el ritual de radio del reabastecimiento. Las lineas citan el TONO de
    // la escena del guion sin reproducirla — esa es del modo historia.
    bar_chancha: 'CHANCHA', ch_ready: '! CHANCHA LISTA — [J] !',
    bar_rasante: 'RASANTE',
    // LA RACHA A RAS: la unica palabra que queda del multiplicador (ver render/hud.js). Se dibuja
    // letra por letra para ocupar el ancho de la barra, asi que conviene que sea CORTA.
    mult_perfect: 'PERFECTO',
    // …y el segundo tiempo, cuando el estado ya esta puesto (core/aguante.js). Corta igual: se
    // dibuja letra por letra para ocupar los 24 px de la barra.
    mult_rasante: 'RASANTE',
    // LA LENGUETA DE LOS PODERES: sale de atras de su barra 3 s (ver render/hud.js, tabListo).
    // Corta, que el cartel mide 21 px.
    poder_listo: 'LISTO',
    // el rechazo por altura: sale por la MISMA lengueta que LISTO, en la barra del RASANTE
    ras_alto: 'MUY ALTO',
    // EL INTERSTICIAL DE CAMPAÑA (G-09): el corte entre una mision y la que sigue.
    inter_dia: 'DÍA SIGUIENTE',
    ch_call: 'CHANCHA, CHANCHA, ACÁ HALCÓN — VENGO SECO',
    ch_ack: 'Acá Chancha. Te copió, Halcón.',
    ch_come: 'La Chancha no abandona. Voy.',
    ch_eta: 'CHANCHA EN {s}',
    ch_arriba: 'Suba, soldado. Recargue.',
    ch_connect: 'Enganchado — no te muevas',
    ch_drop: 'Te saliste — volvé',
    // (29/11, el autor: "¡Quedate dentro de la zona de recarga!" al salirte; "No te muevas mientras cargás, que se sale
    // la manguera" al soltarte moviéndote): las dicen game.js chanchaRadio, con enfriamiento
    ch_zona: '¡Quedate dentro de la zona de recarga!',
    ch_quieto: 'No te muevas mientras cargás, que se sale la manguera',
    ch_full: 'Servite. Nos vemos abajo.',
    ch_bye: 'Me vuelvo, Halcón. Suerte.',
    ch_early: 'TODAVÍA NO, HALCÓN. AGUANTÁ.',
    chAv_viene: 'CHANCHA EN CAMINO', chAv_recarga: 'CHANCHA RECARGANDO COMBUSTIBLE', chAv_vieneS: 'CHANCHA EN CAMINO {s}s', chAv_noLista: 'CHANCHA NO LISTA', chAv_usada: 'CHANCHA YA USADA', chAv_fueraZona: 'FUERA DE ZONA', chAv_noPuede: 'SIN CHANCHA', chAv_noAlcanza: 'NO ALCANZA', chAv_ciclo: 'LA CHANCHA VIENE SOLA', chAv_cicloGastada: 'SIN EXTRA · CHANCHA EN {n} BUQUES', chAv_cicloEste: 'SIN EXTRA · CHANCHA EN ESTE BUQUE', chAv_ruta: 'SIN CHANCHA A PEDIDO', chAv_rutaKm: 'CHANCHA EN LA RUTA: {km} km', chAv_espera: 'CHANCHA EN {t}', chAv_rojo: 'CHANCHA CON EL COMBUSTIBLE EN ROJO', chAv_radarBaja: 'EN RADAR: BAJÁ Y VIENE AL RAS',
    ch_used: 'YA TE CARGUÉ HOY. NO HAY MÁS.',
    // LA CHANCHA CON RUTA (PLAN_NAFTA_ALCANCE N4): viene cuando la llamas, fuera del radar
    ch_radar: 'LA CHANCHA NO ENTRA AL RADAR',
    ch_lista: 'LISTA',
    ch_viene: 'Voy para allá. Aguantá arriba.',
    ch_aca: 'Acá estoy. A la canasta.',
    // PLAN_VUELTA_REAL V5: la palabra clave adentro del radar te delata, y el remolque con fuga
    ch_upa: 'No te sueltes. Te llevamos a upa.',
    ch_broken: 'LA CHANCHA NO BAJA MÁS AL SUR.',
    ola_gigante: '¡OLA GIGANTE!', ola_gigante_sub: 'SUBÍ — POR ENCIMA DEL RADAR',
    ch_sinsonda: 'El Dagger no tiene sonda: no hay Chancha para vos.',
    // LA RADIO DEL TRANSITO DEL NARWAL (M4 / m3) — SPEC_TRAMOS T4. Son cuatro claves porque el
    // transito son cuatro tramos: la conversacion entera de GUION_3 no entra en un popup, y lo
    // que el guion pide no es el texto completo sino que el jugador VUELE mientras escucha. Se
    // eligieron las cuatro lineas que sostienen la escena: la posicion que el jugador va a usar,
    // la pregunta de Gitano, la respuesta que planta el Narwal, y el cierre de Puma.
    // EL TRANSITO DEL NARWAL (GUION_3 M4). Doce entradas y no cuatro: el guion pide "dos o tres
    // minutos en los que el jugador solamente vuela y escucha", y con cuatro lineas eso no es una
    // conversacion, es un cartel en cuatro pedazos. La risa del Gitano tiene que tener tiempo de
    // apagarse sola — ese es el beat, y necesita renglones para caerse.
    m5_boca: 'PUMA: Ahí está. La boca del lobo. Entramos, soltamos, salimos.',
    m5_salida: 'PUMA: Se abre. Mar abierto adelante — y el Ardent esperando.',
    m4_radio1: 'CONDOR: Plata Fiel, anoto posiciones. Dos unidades al noreste, rumbo sur, velocidad diez.',
    m4_radio2: 'CONDOR: Una tercera más atrás, sin confirmar.',
    m4_radio3: 'PUMA: Copiado, Condor.',
    m4_radio4: 'GITANO: Condor, una pregunta de curioso nomás. ¿De dónde sacás vos todo eso?',
    m4_radio5: 'CONDOR: De un barco pesquero llamado Narwal.',
    m4_radio6: 'GITANO: …¿Un pesquero?',
    m4_radio7: 'CONDOR: Setenta metros. Tira la red, la levanta, la vuelve a tirar.',
    m4_radio8: 'GITANO: ¡Pará! ¿La flota inglesa le pasa por adelante a unos tipos que están pescando?',
    m4_radio9: 'CONDOR: Por adelante, por atrás y por arriba. Hace tres semanas.',
    m4_radio10: 'GITANO: …Tres semanas ahí adentro. ¿Y esos tipos qué son? ¿Marina?',
    m4_radio11: 'CONDOR: Un oficial a bordo. El resto, pescadores.',
    m4_radio12: 'VASCO: Sin nada para tirar.',
    // EL COBRO (GUION_3 M5). Mismo tramo que m4, diecisiete dias despues: el jugador reconoce
    // hasta el ritmo de la radio. La perdida es MECANICA, no declarada — aca el HUD no marca las
    // unidades, y el jugador sabe exactamente por que. Nadie se lo explica.
    m5_radio1: 'CONDOR: Plata Fiel, posiciones. Actividad en San Carlos. Varias unidades.',
    m5_radio2: 'GITANO: ¿Varias cuántas, Condor?',
    m5_radio3: 'CONDOR: Varias. No tengo número.',
    m5_radio4: 'GITANO: ¿Cómo que no tenés número? La otra vez me diste hasta la velocidad.',
    m5_radio5: 'GITANO: Condor. Preguntale al pesquero.',
    m5_radio6: '...',
    m5_radio7: 'GITANO: Condor. El pesquero.',
    m5_radio8: 'CONDOR: Hace doce días que no transmite.',
    m5_radio9: 'GITANO: …Copiado.',
    m5_radio10: 'PUMA: Formación cerrada. Entramos.',
    m4_radio13: 'PUMA: No son militares, Gitano. Y están más adentro que nosotros.',
    ch_nozone: 'ACÁ NO ENTRA NADIE, HALCÓN.',
    // menu de PAUSA (overlay sobre la partida congelada)
    pauseTitle: 'Pausa',
    pauseResume: 'Continuar', pauseCartas: 'Ver mejoras', pauseControls: 'Controles',
    cartas_activas: 'Activas', cartas_usadas: 'Usadas', cartas_ninguna: 'Todavía no elegiste ninguna mejora', cartas_usada: 'Usada', cartas_pie: '< >  Mejoras     ENTER / ESC  Volver', cartas_piePad: '◄ ►  Mejoras     ✕ / ◯  Volver', pauseSaveRow: 'Guardar partida',
    pauseQuit: 'Salir de partida',
    pauseReiniciar: 'Reiniciar',
    pauseSaved: 'Partida guardada',
    pauseHint: '[ESC] Reanudar', pauseHintPad: 'START · ◯  Reanudar',
    // guardado / partidas
    saveNew: '+ Guardar nueva',
    saveOver: 'Elegir una existente la sobreescribe',
    savesTitle: 'Partidas guardadas',
    savesEmpty: 'Sin partidas guardadas',
    missionShort: 'Misión {n}',
    // menu de HISTORIA (submenu al elegir el modo)
    campTitle: 'Historia',
    campSecContinue: 'Continuar', campSecNew: 'Nueva partida',
    campContinue: 'Partidas guardadas',
    campContinueDesc: 'Retomar donde la dejaste',
    campC1Desc: 'Mayo 1982',
    campC2Desc: 'Campaña 2',
    campSoon: 'Próximamente',
    libroEnDesarrollo: 'En desarrollo', libroProximamente: 'Próximamente', libroSecProximas: 'Próximamente', libroSinFecha: 'Fecha a confirmar',
    libroSalidasDia: '{n} salidas ese día',   // (26/11: el agrupador por dia del libro de vuelo)
    libroOrdenFechas: 'Por fechas', libroOrdenMisiones: 'Por misiones',   // (29/11: el selector del libro, ◄ ►)
    // HISTORIA EN LA DEMO (12/10): dos secciones — las campañas (la de Mateo, bloqueada) y el LIBRO DE
    // VUELO con las salidas reales (data/libro_vuelo.js).
    campSecCampanas: 'Campañas', campSecLibro: 'Libro de vuelo',
    campAtrasDesc: 'Volver a Historia',
    campCampanasDesc: 'La historia contada, misión por misión', campLibroDesc: 'Salidas reales de la guerra, una por una',
    campBloqueada: 'Próximamente',
    libroHora_lanzamiento: 'lanzamiento', libroHora_despegue: 'despegue', libroHora_ataque: 'ataque', libroHora_mancha: 'la mancha de aceite',
    libroElegir: 'Elegí tu escuadrilla',   // (5/12, el autor: cada fila es una escuadrilla)
    libroCantN: '{n} aviones',
    libroCant: '{n} aviones · misma carga',
    libroCant1: 'Avión solo',
    libroMision: 'Misión',
    // LAS CITAS REALES de las salidas: van palabra por palabra (PROMPT_DEMO_MISIONES_REALES.md). En
    // ingles tambien: son lo que se dijo, y se dijo en castellano.
    // EL PILOTO AMIGO es PATRIA 2 (autor, 14/10), con silueta hasta que tenga retrato.
    libro_r3_harrier: 'HALCÓN 2: ¡Harrier! ¡Harrier!',
    libro_r4_buque: 'HALCÓN 2: ¡Buque enemigo a las tres!',
    libro_r4_quiebre: 'LIBRA: Punto de quiebre. Hasta acá los traje: bajen al ras. ¡Suerte, muchachos!',
    libro_r4_recibido: 'PERRO 1: Recibido, Libra. Gracias. Volvé tranquilo.',
    // (texto del autor, 14/10)
    libro_radar_silencio: 'HALCÓN 2: Estamos por entrar a la zona de radar. Desde ahora, silencio de radio. Evitemos emitir señales electromagnéticas y avivar radares.',
    // LOS SISTEMAS DEL BUQUE (PLAN_DEFENSAS_BUQUE): el rotulo que sale sobre la pieza al cambiar de estado
    sis_danado: 'DAÑADO', sis_fuera: 'FUERA',
    // la placa del siguiente de la fila, y la pantalla de derrota cuando se erro pero se dejo daño
    sis_placa: 'DEFENSAS DEL BUQUE', sis_placa_fuera: 'FUERA: {l}', sis_placa_danado: 'DAÑADO: {l}',
    sis_pero: 'Pero lo dejaste sin {l}.', sis_pero_danado: 'Pero le dañaste {l}.',
    // la radio, cuando una pieza sale FUERA ({n} = su nombre)
    sis_r_lanz: '¡{n} fuera! ¡Ya no tira!', sis_r_dir: '¡Le cegaste el {n}! ¡Tiran a ciegas!',
    sis_r_909: '¡El {n} está apagado! ¡Se puede subir!', sis_r_45: '¡La torre del {n} está callada!',
    sis_r_aa: '¡Callaste un {n}!',
    thr: 'POTENCIA', thr_dead: 'SIN POTENCIA',
    hud_vida: 'SALUD',
    obj_m: ' m',
    title: 'R A S A N T E', subtitle: 'Batalla por Malvinas · Atlántico Sur · 1982',
    tip1: 'Más bajo = más puntos. Esquivar al ras da bonus.',
    tip2: 'La poscombustión duplica el puntaje y quema combustible.',
    tip3: 'Muy alto = te detecta el radar.',
    startPrompt: 'Despegar',
    selTitle: 'Elegí tu avión',
    selHint: '<  >  elegir      ENTER / tocar  despegar',
    modePrompt: 'Modos de juego',
    pressStart: 'Apretá una tecla para empezar', modeQuit: 'Salir', modeQuitDesc: 'Cerrar el juego',
    modeOptions: 'Opciones', modeOptionsDesc: 'Idioma y ajustes del juego',
    optTitle: 'Opciones', optLang: 'Lenguaje', brujula_oeste: 'O',
    optFondo: 'Fondo', optFondo_negro: 'Negro', optFondo_resplandor: 'Resplandor',
    optCrt: 'Efecto CRT',
    optPantalla: 'Pantalla', optPantalla_completa: 'Completa', optPantalla_ventana: 'Ventana', optPantalla_sinbordes: 'Sin bordes', optAlReiniciar: 'Al reiniciar', optTamano: 'Tamaño de ventana', optTamano_disp: 'Dispositivo', optEscala: 'Escala', optEscala_entera: 'Pixel perfecto', optEscala_llenar: 'Llenar', optVsync: 'VSYNC',
    // HORIZONTE GIRATORIO (ver core/horizon.js). Los nombres describen CUANDO gira, no un si/no:
    // el jugador que lo apaga suele hacerlo por mareo, y PIRUETAS es el termino medio.
    optHorizon: 'Horizonte',
    optHzActivo: 'Activo', optHzApagado: 'Apagado', optHzFix: 'Fijo', optHzMoves: 'En piruetas', optHzAll: 'Total',
    // el nombre lleva las teclas: es la unica forma de enterarse de que existen
    optHzFree: 'Libre 360°  [Q] [E]',
    // ESQUEMA DE CONTROL: la unica fila de OPCIONES que cambia como se JUEGA
    optControl: 'Control', optMando: 'Mando', optMando_auto: 'Automático', optMando_teclado: 'Teclado y mouse', optMando_pad: 'Joystick',
    optCtrlDirect: 'Directo', optCtrlBank: 'Por alabeo', optCtrlMira: 'Mira',
    // RED DE RADAR: la malla naranja del techo de deteccion
    optNet: 'Red de radar',
    optNetOff: 'No', optNetEnter: 'Al entrar', optNetAlways: 'Siempre',
    optKeys: '[↑] [↓] Elegir      [ENTER] [>] Cambiar      [ESC] Atrás',
    optKeysSecc: '[↑] [↓] Elegir      [ENTER] [>] Entrar      [ESC] Atrás', optKeysSeccPad: '▲ ▼ Elegir      ✕ Entrar      ◯ Atrás',
    // (8/12) OPCIONES reordenada: el pie segun donde esta el foco (en la fila o en el valor) y las descripciones de cada fila
    optKeysEdit: '[<] [>] Ajustar      [ENTER] [ESC] Listo', optKeysPad: '▲ ▼ Elegir      ✕ Cambiar      ◯ Atrás', optKeysEditPad: '◄ ► Ajustar      ✕ ◯ Listo',
    optSecGeneral: 'General', optSecPantalla: 'Video', optSecVuelo: 'Vuelo',
    optdLang: 'El idioma del juego.',
    optdPantalla: 'Pantalla completa, en ventana o sin bordes.',
    optdTamano: 'El tamaño de la ventana. Solo en modo Ventana.',
    optdEscala: 'Pixel perfecto: píxeles parejos. Llenar: ocupa toda la pantalla.',
    optNitidez: 'Nitidez', optNitidez_alta: 'Alta', optNitidez_baja: 'Baja',
    optdNitidez: 'Alta: letras, agujas y tablero a la resolución de tu pantalla. Baja: como antes, más liviana para computadoras con pocos recursos.',
    optUpgrade: 'Upgrade', optdUpgrade: 'Todas las mejoras visuales nuevas juntas: el mar, el cielo, la tierra, la lluvia, los aviones, los barcos, los soldados, los animales, la mira, las explosiones, las bombas, las balas, los misiles y la barrera del sonido. Apagado, el juego se ve como antes.',
    optUnaImagen: 'Una sola imagen', optdUnaImagen: 'De prueba: barrido y grano sobre todo, la luz del cielo en el tablero y los diálogos en pixel, para que el tablero y el mundo se vean como una sola imagen.',
    optdVsync: 'Evita que la imagen se corte. Se aplica al reiniciar.',
    optLimFps: 'Límite de FPS', optLimFps_no: 'Sin límite', optLimFps_mitad: 'La mitad del monitor',
    optdLimFps: 'Alivia la placa de video. 60 puede dar tirones si el monitor no es de 60, 120 o 240 Hz. La mitad vale desde 100 Hz.',
    optFps: 'FPS', optdFps: 'Muestra los cuadros por segundo arriba a la izquierda, afuera del juego.',
    optdFondo: 'Lo que se ve alrededor del juego.',
    optdCrt: 'Efecto de televisor viejo.',
    optDaltonico: 'Modo daltónico', optdDaltonico: 'Cambia los colores que se confunden y suma un dibujo a cada aviso: en los relojes, la escuadrilla, la brújula y la mira de bombardeo.',
    optdTemblor: 'La pantalla tiembla con los golpes y las explosiones.',
    optdSonidoTodo: 'Prende o apaga todo el sonido.',
    optdVol_musica: 'El volumen de la música. En 0 se apaga.',
    optdVol_ambiente: 'El volumen del mundo y de los enemigos.', optdVol_unidad: 'El volumen de tu avión.',
    optdTemaVuelo: 'Qué música suena mientras volás.',
    optdMando: 'Teclado o joystick. Automático usa el último que tocaste.',
    optdInvX: 'Invierte izquierda y derecha.',
    optdZonaM: 'Cuánto hay que mover el stick para que responda.',
    optdControles: 'La lista de teclas y botones.',
    optVistaIslas: 'Vista en las islas', optVistaIslas_atras: 'De atrás', optVistaIslas_cabina: 'Primera persona', optVistaIslas_arriba: 'Desde arriba',
    optdVistaIslas: 'Desde dónde ves el avión cuando volás sobre el mapa de las islas.',
    optdMejoras: 'Prendé o apagá cada pirueta y carga del Pichón.',
    optdInvY: 'Invierte arriba y abajo.', optdVibra: 'El joystick vibra con los golpes y los disparos.',
    optdControl: 'Cómo responde el avión a las flechas.', optdHorizon: 'Activo: el mundo se inclina cuando el avión gira. Apagado: queda fijo.',
    optdAim: 'La mira va fija adelante del avión o la mueve el mouse.', optdMira: 'La forma de la mira.',
    optdDirector: 'En Por la Patria y Ciclo de Muerte, la dificultad se ajusta a cómo jugás.',
    // ---------- OPCIONES: la pantalla UNICA de configuracion ----------
    // Las filas venian del menu [M], que era solo-castellano porque era una herramienta interna.
    // Al mudarse a OPCIONES —que tiene el selector de IDIOMA adentro— quedar a medio traducir se
    // notaria de una, asi que pasan todas por T().
    optSecSonido: 'Sonido', optSonidoTodo: 'Todo el sonido', optMusicaOn: 'Música', optTemaVuelo: 'Música en vuelo', optTemaAzar: 'Mixto', optTemaInstr: 'Solo instrumental', optTemaVocal: 'Solo vocal', optMusSin: 'Sin música', optVol_musica: 'Volumen de música', optVol_ambiente: 'Volumen de ambiente', optVol_unidad: 'Volumen de unidad',
    optSecJuego: 'Juego', optSecControl: 'Mando y vuelo', optSecPartida: 'Partida',
    optSecAmbiente: 'Ambiente',
    optNoteAmbiente: 'Fondo y Agua los elige la campaña en cada misión', optNoteAmbienteK: '', optNoteAmbienteP: '',
    optSecMapa: 'Mapa  ·  solo Por la Patria y Ciclo de Muerte',
    optSecCiclo: 'Solo Ciclo de Muerte', optSecArena: 'Solo Minutos Sagrados',
    optSecDebug: 'Depuración  ·  herramientas de desarrollo',
    optSecDev: '— Solo en DEV: herramientas de desarrollo, no las ve el jugador —',
    optYes: 'Sí', optNo: 'No',
    optMira: 'Retículo', optMoves: 'Piruetas',
    optAim: 'Mira', optAimFixed: 'Fija', optAimFree: 'Móvil (mouse)',
    optDirector: 'Dificultad adaptativa',
    optVibra: 'Vibración', optVibra_si: 'Sí', optVibra_suave: 'Suave', optVibra_no: 'No',
    mejdVibra: 'El joystick vibra al tocar el agua, al recibir balas o daño, al soltar cada carga y con el cañón', mejkVibra: 'Solo con joystick',
    optGas: 'Modo potencia', optGas_gas: 'Normal', optGas_fija: 'Estable', optGas_planeo: 'Suave · Carga', optGas_planeo_m: 'Suave · Mantener', optGas_reg: 'Regulador',
    optInvY: 'Eje Y', optInvYNo: 'Arriba sube', optInvYYes: 'Invertido',
    optInvX: 'Eje X', optInvXNo: 'Normal', optInvXYes: 'Invertido',
    optZonaM: 'Zona muerta del stick', optZonaM_chica: 'Chica', optZonaM_media: 'Media', optZonaM_grande: 'Grande',
    optTemblor: 'Temblor de pantalla', optTemblor_si: 'Sí', optTemblor_suave: 'Suave', optTemblor_no: 'No',
    optSquad: 'Escuadrilla', optSquadSolo: 'Solo',
    // MODELO DE SALUD / AVERIAS (core/damage.js)
    optDmg: 'Daño del avión',
    optDmg_squad: 'Escuadrilla', optDmg_integ: 'Integridad', optDmg_visual: 'Integridad (visual)',
    optRelevo: 'Al perder un avión',
    optRelevo_auto: 'Según el modo', optRelevo_dmg: 'Vuelve averiado', optRelevo_kill: 'Derribado',
    optPasadaSlow: 'Ralentí de la pasada',
    esquivo: 'ESQUIVADO', misilAviso: 'SIDEWINDER',
    dmg_ok: 'AVIÓN SANO', dmg_hit: 'AVERÍA LEVE',
    dmg_dmg: 'AVERIADO — SIN POSCOMBUSTIÓN', dmg_crit: 'CRÍTICO — SOLO LO BÁSICO',
    optFuel: 'Combustible', optEnergy: 'Energía',
    optEnemies: 'Enemigos', optEnemiesOn: 'Móviles', optEnemiesOff: 'Quietos',
    optSky: 'Fondo',
    optSkyDusk: 'Atardecer', optSkyNight: 'Noche', optSkyStorm: 'Tormenta',
    optSkyClear: 'Despejado', optSkyCloudy: 'Nublado', optSkySun: 'Sol pleno',
    optSkyMoon: 'Luna llena', optSkyDawn: 'Amanecer',
    // AVISO DE LA OLA REBELDE (SPEC_AGUA_OLAS F7.2): lo grita un Fiel que la vio antes que vos.
    ola_call: 'PARED DE AGUA ADELANTE',
    optWater: 'Agua', optWaterSea: 'Mar', optWaterViolet: 'Violeta',
    optWaterAuto: 'Auto (según el cielo)', optWaterStorm: 'Temporal', optWaterNight: 'Noche',
    optWaterSun: 'Turquesa', optWaterDawn: 'Amanecer',
    // LLUVIA: ambiente puro, no cambia la dificultad (ver render/rain.js)
    optNoteAgua3D: 'PRUEBA — con el agua 3D las olas esquivables NO se dibujan (siguen matando).',
    optAgua3D: 'Agua 3D (pasillo)', optAgua3D_2d: 'no', optAgua3D_3d: 'sí',
    // LAS TRES CAPAS DEL 3D (P3/P6/P2). Van juntas y pegadas al agua 3D porque son la misma
    // pregunta: como se ve el mundo cuando lo pone three.
    optNote3D: 'PRUEBA — las tres capas valen en el climax Y en el pasillo. No tocan el juego.',
    optDuo3D: 'Buque con el clima', optDuo3D_on: 'sí', optDuo3D_off: 'no',
    optBruma3D: 'Bruma en capas', optBruma3D_on: 'sí', optBruma3D_off: 'no',
    optAves3D: 'Bandadas', optAves3D_on: 'sí', optAves3D_off: 'no',
    optBlur: 'Desenfoque de poscombustión', optBrillo: 'Resplandor', optBorde: 'Luz de borde', optBlurOn: 'sí', optBlurOff: 'no',
    optRain: 'Lluvia', optRainOff: 'No', optRainDrizzle: 'Garúa', optRainRain: 'Lluvia', optRainStorm: 'Tormenta',
    // NIEBLA DE GUERRA: el velo de los COSTADOS (render/marco.js). Es preferencia, no dificultad
    // — no tapa nada que te pueda pegar. La otra NIEBLA, la de abajo, si.
    optMarco: 'Niebla de guerra',
    optMarco_off: 'Desactivado', optMarco_bruma: 'Bruma', optMarco_focus: 'Focus',
    optZigzag: 'Pasillo en zigzag',
    optZigzag_0: 'Recto', optZigzag_1: 'Suave', optZigzag_2: 'Callejón',
    optZigzag_3: 'Costa izquierda', optZigzag_4: 'Costa derecha',
    optBarreras: 'Barreras en el callejón',
    optBarreras_0: 'Ninguna', optBarreras_1: 'Pocas', optBarreras_2: 'Muchas',
    optNoteBarreras: 'Cierran el pasillo de lado a lado: se pasan por arriba o por abajo. Solo con laderas de los DOS lados.',
    optTerrain: 'Terreno', optTerrainSea: 'Mar', optTerrainLand: 'Tierra', optTerrainCoast: 'Costa',
    optWind: 'Viento',
    // NIEBLA: dificultad, no ambiente (ver systems/fog.js)
    optFog: 'Niebla', optFogOff: 'No', optFogLight: 'Visible', optFogThick: 'Casi nula',
    optFogLen: 'Largo de niebla', optFogLen0: 'Corto', optFogLen1: 'Medio', optFogLen2: 'Largo', optFogLen3: 'Muy largo',
    optObst: 'Obstáculos', optObst0: 'Ninguno', optObst1: 'Pocos', optObst2: 'Normal', optObst3: 'Muchos',
    optBombs: 'Bombardeo', optBombs0: 'No', optBombs1: 'Poco', optBombs2: 'Normal', optBombs3: 'Intenso',
    optCoast: 'Costa', optCoastShort: 'Corta', optCoastMid: 'Normal', optCoastLong: 'Larga',
    optRunway: 'Pista',
    optCliff: 'Acantilado',
    optStart: 'Arranque', optStartRunway: 'Pista', optStartAir: 'En vuelo',
    optMeters: 'Metros', optShip: 'Buque',
    optHitboxes: 'Hitboxes', optDevcam: 'Modo cámara', optDevcamOff: 'Normal', optDevcamOn: 'Libre',
    // ---------- MEJORAS DEL PICHON: la sub-pantalla de todo lo que toca al AVION ----------
    // Dos bloques en la misma pantalla porque son dos cosas distintas: arriba lo que el Pichon le
    // hizo al avion (y por eso lleva su voz), abajo las preferencias de la persona que lo vuela.
    // Meter la mira del mouse bajo el nombre del Pichon lo pondria inventando cosas que no invento.
    // Despues de M9 el bloque de arriba cambia de nombre — es su libreta, no ya la dupla.
    optMejoras: 'Mejoras del Pichón', optMejorasGo: 'Ver',
    mejTitle: 'Mejoras del Pichón',
    mejSecPiruetas: 'Piruetas del Pichón', mejSecCarga: 'Carga del Pichón', mejSecPuesto: 'Puesto de piloto',
    mejOn: 'Activa', mejOff: 'Apagada',
    mejWhat: 'Qué hace', mejHowto: 'Cómo se hace',
    mejKeys: '[↑] [↓] Elegir      [←] [→] Prender / apagar      [ESC] Volver', mejKeysPad: '▲ ▼ Elegir      ◄ ► Prender / apagar      ◯ Volver',
    // PUESTO DE PILOTO: una linea de que hace cada fila, y con que se toca. La tabla completa de
    // teclas sigue estando en OPCIONES — esto es el recordatorio de la fila que tenes marcada.
    mejdMoves: 'Interruptor maestro: apaga todas las piruetas de golpe', mejkMoves: 'secuencias de toques',
    mejdControl: 'Qué hacen las flechas: empujar de costado o rolar',    mejkControl: '← →',
    mejdHorizon: 'Cuánto se inclina el mundo cuando el avión rola',      mejkHorizon: 'Q E  ·  stick der',
    mejdAim: 'La mira va fija adelante del avión o la lleva el mouse',   mejkAim: 'CAPS LOCK  ·  mouse',
    mejdMira: 'Cuál de los nueve retículos se dibuja',                   mejkMira: '—',
    mejdDirector: 'En Por la Patria y Ciclo de Muerte: si venís sobrado aprieta, y si te están dando te da un respiro',  mejkDirector: 'Solo modos sueltos',
    mejdGas: 'Normal: soltar el gas es caer. Estable: arriba y abajo como los costados, la altura queda. Suave: igual, pero sin la flechita de LT (SHIFT izq) se asienta hacia abajo; Carga la llena y se gasta sola, Mantener sostiene mientras apretás',  mejkGas: 'W · S · stick izq',
    mejdInvY: 'Si arriba sube o baja. Teclado y stick, en todos los modos',  mejkInvY: 'W · S · stick izq',
    mejdNet: 'La malla que marca la altura donde empieza el radar',      mejkNet: '—',
    mejdEnergy: 'Altura y velocidad se intercambian: picar acelera',     mejkEnergy: 'W  ·  S',
    // ---------- CONTROLES: sección informativa de OPCIONES (no se cambia nada, se LEE) ----------
    // Sale de lo que hace core/input.js, no de lo que debería hacer. Los nombres de botón son los
    // de un mando estilo PlayStation, que es el mapeo estándar de la Gamepad API.
    optSecCtrl: 'Controles',
    optColKb: 'Teclado', optColPad: 'Joystick',
    ctrlFly: 'Esquivar',        ctrlFlyK: 'A   ·   D',          ctrlFlyP: 'stick izq ← →',
    ctrlGas: 'Subir ↑',     ctrlGasK: 'W',                  ctrlGasP: 'stick izq arriba',
    ctrlDive: 'Picada',         ctrlDiveK: 'S',                 ctrlDiveP: 'stick izq abajo',
    ctrlGasSube: 'Aumentar potencia', ctrlGasBaja: 'Reducir potencia', regCorte: 'MOTOR RECALENTADO', ctrlRegAux: 'Potencia: + stick der ▲ ▼',
    ctrlMant: 'Potencia', ctrlMantK: 'SHIFT izq',                 ctrlMantP: 'mantener LT',
    ctrlGun: 'Disparar cañón',  ctrlGunK: 'ESPACIO',    ctrlGunP: '✕',
    // BOMBA y no MISIL (12/9): lo que el avion lleva colgado y lo que suelta es una bomba —el
    // estante del tablero la dibuja—. MISIL quedo para lo que te tiran a vos.
    ctrlMsl: 'Soltar arma secundaria', ctrlMslK: 'Q   ·   Z', ctrlMslP: '□',
    ctrlSecund: 'Seleccionar arma secundaria', ctrlSecundK: 'NUM 8  ·  1 2', ctrlSecundP: 'cruceta ▼ + stick der',
    ctrlBoost: 'Activar poscombustión', ctrlBoostK: 'SHIFT der   ·   C',    ctrlBoostP: 'R2',
    ctrlBrake: 'Freno',         ctrlBrakeK: 'SHIFT izq + ↑  ·  G',        ctrlBrakeP: 'LT + stick der ▲',
    ctrlTurn: 'Media vuelta (3D)', ctrlTurnK: 'W  S  S',          ctrlTurnP: 'stick izq ↑ ↓ ↓',
    ctrlPips: 'Reparto de energía (3D)', ctrlPipsK: '3',        ctrlPipsP: 'cruceta ▲',
    ctrlRoll: 'Rolar / giro 360°', ctrlRollK: '← →',    ctrlRollP: 'stick der ← →',
    ctrlPan: 'Mirar arr / abajo', ctrlPanK: '↑',      ctrlPanP: 'stick der ↓',
    ctrlMoves: 'Piruetas',      ctrlMovesK: 'secuencias de toques', ctrlMovesP: 'los dos sticks',
    // (29/11, el autor) EL TUTORIAL: la bomba se suelta SOLO con la mira titilando sobre el buque (⛴ = el casco con la mira,
    // render/glifos.js); el vidrio salado se lava SUBIENDO VERTICAL y BAJANDO VERTICAL (el tirabuzon al cielo y la barrena);
    // y en la lamina del RASANTE se puede volver al paso anterior
    ctrlBombaBuque: 'Bombardeá el buque', ctrlBombaBuqueK: 'mantener ↓ + ⛴ + ENTER', ctrlBombaBuqueP: '⛴ + stick der ▼ + R3',
    ctrlCielo: 'Subir vertical', ctrlCieloK: 'SHIFT izq + ↑ (cobra) → W W W', ctrlCieloP: 'LT + stick der ↑ (cobra) → stick izq ↑ ↑ ↑',
    ctrlBarrena: 'Bajar vertical', ctrlBarrenaK: 'SHIFT izq + ↑ (cobra) → S S S', ctrlBarrenaP: 'LT + stick der ↑ (cobra) → stick izq ↓ ↓ ↓',
    tutC_bombardea: 'BOMBARDEÁ EL BUQUE', tutC_cielo: 'SUBÍ VERTICAL HASTA LAS NUBES', tutC_barrena: 'AHORA BAJÁ VERTICAL', demoAtras: 'ATRÁS',
    ctrlBomba: 'Recorrido de bomba y soltar', ctrlBombaK: '↓ + ENTER', ctrlBombaP: 'stick der ▼ + R3', ctrlTonel: 'Tonel',         ctrlTonelK: 'D D  ·  A A',  ctrlTonelP: 'stick izq → →',
    ctrlHands: 'zigzag: mano izq · rolidos: mano der', ctrlHandsK: '', ctrlHandsP: '',
    ctrlWasd: 'con la mira Móvil, las flechas vuelven a volar', ctrlWasdK: '', ctrlWasdP: '',
    // en la PASADA no hay controles nuevos: el mismo boton suelta la ristra entera
    ctrlArena: 'en 3D se vuela igual: A D viran, soltar W cae', ctrlArenaK: '', ctrlArenaP: '',
    ctrlBombs: 'en la pasada, la bomba suelta la ristra', ctrlBombsK: '', ctrlBombsP: '',
    ctrlSame: 'esta tabla vale igual en los cuatro modos', ctrlSameK: '', ctrlSameP: '',
    ctrlBoth: 'todo se juega con teclado O con joystick, sin excepción', ctrlBothK: '', ctrlBothP: '',
    ctrlAim: 'Fijar mira', ctrlAimK: 'CAPS LOCK · mouse',  ctrlAimP: 'siempre fija',
    mandoFrenoLT: 'FRENO (CON LT)', ctrlDireccion: 'Dirección de vuelo', ctrlMiraB: 'Apuntar arma secundaria', ctrlMiraSec: 'Apuntar arma secundaria', ctrlRbSec: '+ A: lanzarla', ctrlMiraBK: 'mantener ↓', ctrlMiraBP: 'mantener stick der ▼',
    ctrlTiraB: 'Lanzar bomba', ctrlTiraBK: 'ENTER', ctrlTiraBP: '□',
    ctrlTren: 'Tren (al aterrizar)', ctrlTrenK: 'T',            ctrlTrenP: '□',
    ctrlTempo: 'Activar concentración', ctrlTempoK: 'E   ·   4',      ctrlTempoP: 'R1',
    ctrlChancha: 'Llamar Hercules', ctrlChanchaK: 'NUM 6  ·  3', ctrlChanchaP: 'cruceta ►',
    ctrlTanques: 'Soltar tanques', ctrlTanquesK: 'B', ctrlTanquesP: '□',
    ctrlChapitas: 'Soltar chafitas', ctrlChapitasK: 'R   ·   H', ctrlChapitasP: '◯',
    ctrlCambio: 'Cambio piloto', ctrlCambioK: 'NUM 2  ·  P', ctrlCambioP: 'sin botón',
    ctrlInv: 'Invertir el eje Y', ctrlInvK: 'Opciones: eje Y',  ctrlInvP: 'Opciones: eje Y',
    ctrlRasante: 'Acertar rasante', ctrlGunRas: 'Disparar cañón / acertar rasante', ctrlEyectaRas: 'Eyectar / acertar rasante', ctrlRasanteK: '5',           ctrlRasanteP: 'cruceta ▲ · ✕',
    // LOS MANDOS DEL REGULADOR (9/12, core/i18n.js `setCtrlReg`): con el REGULADOR puesto —la version full— estas pisan a las
    // de arriba. Potencia: R3 mantenido + stick der; freno: L3; LT tambien dispara; LB la mira y □ suelta; RB concentracion
    ctrlMantBaja: 'Reducir potencia', ctrlMantBajaK: 'SHIFT izq + ↓  ·  SHIFT izq + RUEDITA', ctrlMantBajaP: 'stick der ▼ + R3',   // (22/12, el autor: como el R3 del mando; core/input.js gasTeclado)
    // (24/12, docs/sistemas/CONTROLES_ANALISIS.md) LA DISTRIBUCION NUEVA, toda aca: apuntar + gatillo = suelta, en los cuatro mandos
    ctrlMantPReg: 'stick der ▲ + R3', ctrlBrakePReg: 'L3', ctrlGunPReg: '✕  ·  LB', ctrlBombaBuquePReg: 'mantener LT + ⛴ + □', ctrlBombaPReg: 'mantener LT + □', ctrlMiraBPReg: 'mantener LT',   // el joystick de siempre (tuning.js MANDO_NUEVO)
    // (24/12) con la mano derecha en el MOUSE
    ctrlGunKMou: 'ESPACIO  ·  CLIC_IZQ', ctrlMiraBKMou: 'mantener CLIC_DER', ctrlMslKMou: 'CLIC_DER + CLIC_IZQ', ctrlTiraBKMou: 'CLIC_DER + CLIC_IZQ', ctrlTanquesKMou: 'CLIC_DER + CLIC_IZQ', ctrlBombaKMou: 'CLIC_DER + CLIC_IZQ', ctrlBombaBuqueKMou: 'CLIC_DER + ⛴ + CLIC_IZQ',
    ctrlRollKMou: 'Q  ·  E', ctrlSecundKMou: '1  ·  2  ·  CLIC_RUEDA', ctrlEyectaKMou: 'mantener Q + E', ctrlMantKMou: 'R  ·  RUEDITA', ctrlMantBajaKMou: 'F  ·  RUEDITA',
    // (24/12) EL JOYSTICK NUEVO (tuning.js MANDO_NUEVO): lo que no esta aca es lo de `…PReg`; `…PNue` queda para el HOTAS
    ctrlMantPJoy: 'cruceta ▲', ctrlMantBajaPJoy: 'cruceta ▼', ctrlGunPJoy: '✕  ·  RT', ctrlSecundPJoy: 'R3 + stick der', ctrlBoostPJoy: 'LB', ctrlChanchaPJoy: 'SELECT', ctrlRasantePJoy: '✕', ctrlCambioPJoy: 'cruceta ►', ctrlMslPJoy: 'LT + □', ctrlTiraBPJoy: 'LT + □', ctrlTanquesPJoy: 'LT + □',
    mandoR3Arma: 'R3 + MOVER: ELEGIR ARMA', ctrlMslMira: 'Con la mira, soltar arma',
    ctrlMantPNue: 'cruceta ▲', ctrlMantKReg: 'R', ctrlMantBajaPNue: 'cruceta ▼', ctrlMantBajaKReg: 'F', ctrlBrakePNue: '□', ctrlBrakeKReg: 'Z',
    ctrlGunPNue: 'RT', ctrlMiraBPNue: 'mantener LT', ctrlMslPNue: 'LT + RT', ctrlMslKReg: '↓ + ESPACIO', ctrlTiraBPNue: 'LT + RT', ctrlTiraBKReg: '↓ + ESPACIO',
    ctrlBombaBuquePNue: 'mantener LT + ⛴ + RT', ctrlBombaBuqueKReg: '↓ + ⛴ + ESPACIO', ctrlBombaPNue: 'mantener LT + RT', ctrlBombaKReg: '↓ + ESPACIO',
    ctrlSecundPNue: 'cruceta ►', ctrlSecundKReg: '1  ·  2', ctrlBoostPNue: 'LB', ctrlBoostKReg: 'SHIFT izq', ctrlRollKReg: '← →  ·  Q E',
    ctrlTempoKReg: 'X', ctrlChapitasKReg: 'C', ctrlRadarKReg: 'G', ctrlChanchaPNue: 'SELECT', ctrlChanchaKReg: '3', ctrlTanquesPNue: 'LT + RT', ctrlRasantePNue: '✕', ctrlRasanteKReg: 'V',
    ctrlTallerKReg: 'T el que vuela  ·  Y todos', ctrlEyectaKReg: 'mantener Q + E (o ← + →)', ctrlGasEyecta: 'Aumentar potencia / eyectar', ctrlGunMira: 'Cañón / apuntando, soltar arma', ctrlFrenoTren: 'Freno',
    ctrlEyectaPrep: 'Preparar eyección (5 s)', ctrlEyectaPrepK: 'solo joystick', ctrlEyectaPrepP: 'cruceta ◄',
    ctrlEyecta: 'Eyectar', ctrlEyectaK: 'mantener ← + → (o Q + E)', ctrlEyectaP: 'cruceta ▲ · LB + RB',
    // (4/12, el autor: el aviso de SHIFT+R en vuelo "no debe aparecer… debe ser parte de opciones")
    ctrlTaller: 'A la base a reparar (Por la Patria · Ciclo)', ctrlTallerK: 'R el que vuela  ·  SHIFT + R todos', ctrlTallerP: 'cruceta ◄',
    ctrlEspecial: 'Activar arma terciaria',   // (23/11, la Y del mando: hoy el radar, en los que lo llevan)
    ctrlRadar: 'Radar (mantener)', ctrlRadarK: 'F   ·   Y',   ctrlRadarP: '△',
    ctrlMapa: 'Mapa (Las Islas)', ctrlMapaK: 'M', ctrlMapaP: '—',
    ctrlMusic: 'Cambiar música', ctrlMusicK: 'N',        ctrlMusicP: '—',
    ctrlPause: 'Pausa',         ctrlPauseK: 'ESC',              ctrlPauseP: 'START',
    // LA PANTALLA DE CONTROLES por categorias (17/11, data/controles.js)
    ctrlCat_disposicion: 'Disposición', mandoTituloRaton: 'Teclado + mouse', mandoRaton: 'Mover el mouse: la mira. La mano izquierda queda en el teclado; las flechas no hacen falta.', mandoCLIC_IZQ: 'CLIC IZQ', mandoCLIC_DER: 'CLIC DER', mandoCLIC_RUEDA: 'CLIC RUEDITA', ctrlCat_movilidad: 'Movilidad', ctrlCat_armas: 'Armas', ctrlCat_piruetas: 'Piruetas', ctrlCat_escuadrilla: 'Escuadrilla', ctrlCat_general: 'General',
    ctrlColAccion: 'Acción', ctrlColPirueta: 'Pirueta', ctrlColCombo: 'Cómo se pide', ctrlColDur: 'Dura',
    ctrlPirNota: 'L o W A S D: la mano izquierda · R o las flechas: la derecha · freno: SHIFT izq + ↑ (o G), en el joystick L2 + stick der. ▲',
    ctrlPirNotaReg: 'L o W A S D: la mano izquierda · R o las flechas: la derecha (con el mouse, Q E) · freno: Z, en el joystick L3', ctrlPirNotaNue: 'L o W A S D: la mano izquierda · R o las flechas: la derecha (con el mouse, Q E) · freno: Z, en el joystick □ / X',
    ctrlHintPir: '◄ ►  Categoría     ·     ▲ ▼  Recorrer  (arriba de todo: el mando)     ·     ESC  Volver', ctrlHintPirPad: '◄ ►  Categoría     ·     ▲ ▼  Recorrer  (arriba de todo: el mando)     ·     ◯  Volver',
    ctrlEspejo: 'o al revés', ritCualquiera: 'cualquier mano', ritMirar: 'mantené mirando', ritMirarSuelta: 'mantené y soltá', ritJuntas: 'apretá juntas',
    ritRapidos: '{n} toques rápidos', ritToque: 'un toque',
    mandoConf_nueva: 'Configuración 1', mandoConf_clasica: 'Configuración 2', optMandoConf: 'Configuración del joystick', optdMandoConf: '1: ✕ y R2 disparan, R3 elige el arma. 2: ✕ y L1 disparan, R3 es la potencia. La personalizada se arma en Controles.', ctrlHintConf: '◄ ►  Ver otra     ·     ENTER  Usar esta     ·     ▲  Volver a las categorías', ctrlHintConfPad: '◄ ►  Ver otra     ·     ✕  Usar esta     ·     ▲  Volver a las categorías', ctrlHintConfEnUso: '◄ ►  Ver otra     ·     ▲  Volver a las categorías', ctrlHintConfEnUsoPad: '◄ ►  Ver otra     ·     ▲  Volver a las categorías', ctrlHintDisp: '◄ ►  Categoría     ·     ▲  Elegir mando     ·     ▼  Elegir configuración     ·     ESC  Volver', ctrlHintDispPad: '◄ ►  Categoría     ·     ▲  Elegir mando     ·     ▼  Elegir configuración     ·     ◯  Volver',   // (24/12)
    mandoConf_mia: 'Personalizada', mioTitulo: 'Joystick personalizado', mioBot_guardar: 'GUARDAR', mioBot_cancelar: 'CANCELAR', mioBot_reinicia: 'RESTAURAR ORIGINALES', mioGuardada: 'GUARDADA', mioSinGuardar: 'TENÉS CAMBIOS SIN GUARDAR', mioFijo: 'fijo', mioBot_deshacer: 'DESHACER', mioDeshizo: 'ÚLTIMO CAMBIO DESHECHO', mioFaltan: 'SIN BOTÓN: {a}', mioFaltanIgual: 'ASIGNALE UNO: SIN ESO NO SE PUEDE GUARDAR', ctrlHintBot: '◄ ►  Elegir     ·     ENTER  Aceptar     ·     ▲ / ESC  Volver a las acciones', ctrlHintBotPad: '◄ ►  Elegir     ·     ✕  Aceptar     ·     ▲ / ◯  Volver a las acciones', ctrlHintConfMia: '◄ ►  Ver otra     ·     ENTER  Personalizar     ·     ▲  Volver a las categorías', ctrlHintConfMiaPad: '◄ ►  Ver otra     ·     ✕  Personalizar     ·     ▲  Volver a las categorías',
    ctrlHintMio: 'FLECHAS  Elegir la acción     ·     ENTER  Cambiarle el botón     ·     ESC  Salir', ctrlHintMioPad: '▲ ▼ ◄ ►  Elegir la acción     ·     ✕  Cambiarle el botón     ·     ◯  Salir', ctrlHintGraba: 'Hasta tres botones juntos: al soltar queda     ·     ESC  Dejarlo como estaba', ctrlHintGrabaPad: 'Hasta tres botones juntos: al soltar queda     ·     START  Dejarlo como estaba',
    mioPaso1: 'ELEGÍ LA ACCIÓN', mioPaso2: 'TOCÁ PARA CAMBIARLA', mioPaso3: 'APRETÁ TU BOTÓN', mioHasta: 'UNO, O HASTA TRES JUNTOS', mioListo: '{a}', mioArmar: 'Personalizar', mioConecta: 'CONECTÁ UN JOYSTICK', mioIgual: 'QUEDÓ COMO ESTABA', mioReinicio: 'VOLVIERON LOS ORIGINALES. FALTA GUARDAR', mioSinBoton: 'SIN BOTÓN', mioPaso: '{a} PASÓ A {b}', mioSin: '{a} QUEDÓ SIN BOTÓN',
    tecTitulo: 'Teclado personalizado', ctrlHintTec: 'FLECHAS  Elegir la acción     ·     ENTER  Cambiarle la tecla     ·     ESC  Salir', ctrlHintTecPad: '▲ ▼ ◄ ►  Elegir la acción     ·     ✕  Cambiarle la tecla     ·     ◯  Salir', tecPaso3: 'APRETÁ TU TECLA', tecHasta: 'UNA SOLA', tecFija: 'ESA TECLA ES FIJA: PROBÁ CON OTRA', ctrlHintGrabaTec: 'Apretá la tecla nueva: si la usa otra acción, se intercambian     ·     ESC  Dejarla como estaba', ctrlHintGrabaTecPad: 'Apretá la tecla nueva: si la usa otra acción, se intercambian     ·     ◯  Dejarla como estaba',
    tec_Izq: 'Izquierda', tec_Der: 'Derecha', tec_Gas: 'Subir', tec_Dive: 'Picada', tec_RolIzq: 'Rolar a la izquierda', tec_RolDer: 'Rolar a la derecha', tec_Mant: 'Más potencia', tec_MantBaja: 'Menos potencia', tec_Boost: 'Poscombustión', tec_Brake: 'Freno', tec_Gun: 'Cañón', tec_Tanque: 'Elegir tanques', tec_Bomba: 'Elegir bomba', tec_Chapitas: 'Chafitas', tec_Rasante: 'Acertar rasante', tec_Tempo: 'Concentración', tec_Radar: 'Radar', tec_Chancha: 'Hércules', tec_Cambio: 'Cambio de piloto', tec_Taller: 'A la base', tec_TallerT: 'Todos a la base',
    mio_Gun: 'Disparar cañón', mio_Gun2: 'Disparar cañón (2.º botón)', mio_Rasante: 'Acertar rasante', mio_MiraB: 'Apuntar arma secundaria', mio_Msl: 'Soltar arma secundaria', mio_Secund: 'Seleccionar arma secundaria', mio_Chapitas: 'Soltar chafitas', mio_Especial: 'Activar arma terciaria', mio_Boost: 'Activar poscombustión', mio_Tempo: 'Activar concentración', mio_Brake: 'Freno', mio_Mant: 'Aumentar potencia / eyectar', mio_MantBaja: 'Reducir potencia', mio_EyectaPrep: 'Preparar eyección', mio_Cambio: 'Cambio de piloto', mio_Chancha: 'Llamar al Hércules',
    ctrlHint: '◄ ►  Categoría     ·     ▲  Elegir mando     ·     ESC  Volver', ctrlHintPad: '◄ ►  Categoría     ·     ▲  Elegir mando     ·     ◯  Volver', ctrlHintSw: '◄ ► / ENTER  Solo teclado, con mouse o joystick     ·     ▼  Volver a la lista', ctrlHintSwPad: '◄ ► / ✕  Solo teclado, con mouse o joystick     ·     ▼  Volver a la lista', ctrlSwCambia: '◄ ►  Cambiar', ctrlSwTeclado: 'Solo teclado', ctrlSwRaton: 'Teclado + mouse', ctrlSwJoy: 'Joystick', optCtrlVer: 'Ver',
    ctrlMenu: 'En los menús',   ctrlMenuK: 'flechas · ENTER · ESC', ctrlMenuP: 'cruceta · ✕ · ◯',
    selKeys: '[ESC] Atrás      [ENTER] Seleccionar', selKeysPad: '◯ Atrás      ✕ Seleccionar',
    escFenix: 'ESCUADRÓN FÉNIX',   // la ficha del avion de un avion del Fenix (render/menus.js)
    modeTutorial: 'Tutorial', modeTutorialDesc: 'Lo básico para volar',
    tutC_radarSube: 'SUBÍ POR ENCIMA DEL NIVEL DEL RADAR', tutC_radarBaja: 'VOLVÉ POR DEBAJO DEL NIVEL DEL RADAR',
    avisoTutTitulo: 'Todavía no terminaste el tutorial', avisoTutTexto: 'Sin las primeras tres etapas vas a volar sin saber lo básico.', avisoTutFaltan: 'Te faltan las etapas {n}', avisoTutIr: 'Ir al tutorial', avisoTutIgual: 'Jugar igual',
    // LA BIENVENIDA DE JUAN (21/12): el texto que escribio el autor, tal cual (solo la tilde de emoción). render/menus.js drawJuanBienvenida
    juanBienvTexto: 'Rasante puede resultar algo complejo al inicio. Es un juego que intenta transmitir las complejidades de nuestros pilotos argentinos durante la guerra, manteniendo emoción y adrenalina.\nPara una mejor experiencia te recomiendo finalizar el tutorial antes de jugar cualquier modo.\nSaludos. Volá bajo.', juanBienvOk: 'Entendido',
    avisoGuardaTitulo: '¿Guardar los cambios?', avisoGuardaTexto: 'Cambiaste: {q}.', avisoGuardaSub: 'Si los descartás, todo vuelve a como estaba.', avisoGuardaSi: 'Guardar', avisoGuardaNo: 'Descartar', avisoGuardaPie: '◄ ►  Elegir     ·     ENTER  Aceptar     ·     ESC  Seguir cambiando', avisoGuardaPiePad: '◄ ►  Elegir     ·     ✕  Aceptar     ·     ◯  Seguir cambiando', optSinGuardar: 'Sin guardar', confEnUso: 'En uso', confPrevia: 'Vista previa', confUsar: 'Usar esta', optTecConf: 'Configuración del teclado', optTemaMenu: 'Tema musical',   // (24/12)
    avisoResTitulo: '¿Restaurar valores?', avisoResTexto: 'Todas las opciones vuelven a como vienen de fábrica.', avisoResSub: 'El idioma no cambia.', avisoResSi: 'Restaurar', avisoResNo: 'Cancelar',
    optRestaurar: 'Restaurar valores', optRestaurarGo: 'Restaurar', optdRestaurar: 'Vuelve todas las opciones a como vienen de fábrica.', optRestaurado: 'Opciones restauradas',
    avisoReiTitulo: 'Hay que reiniciar', avisoReiTexto: 'Este cambio de pantalla se aplica al volver a abrir el juego.', avisoReiAhora: 'Reiniciar ahora', avisoReiDespues: 'Después',
    avisoUpgTitulo: 'Hay que reiniciar la misión', avisoUpgTexto: 'El cambio de Upgrade se aplica al arrancar una misión.', avisoUpgSub: 'Si seguís así, queda para la próxima.', avisoUpgSi: 'Reiniciar misión', avisoUpgNo: 'Seguir así',
    tutC_secTanque: 'ELEGÍ LOS TANQUES', tutC_secBomba: 'VOLVÉ A LA BOMBA', tutC_momentum: 'ACTIVÁ LA CONCENTRACIÓN', tutC_esquivaMom: 'ESQUIVÁ {n} GLOBOS CON CONCENTRACIÓN', tutC_perfecto: 'VOLÁ A MENOS DE 7,5 METROS POR 4 SEGUNDOS', tutC_esquiva: 'ESQUIVÁ {n} GLOBOS', tutC_sosten: 'CARGÁ EL SOSTÉN', tutC_sal: 'SUBÍ POR ENCIMA DE LOS 200 METROS', tutC_hielo: 'SOBREPASÁ LAS NUBES HASTA QUE EL TERMÓMETRO BAJE A -1°', tutC_virar: 'VIRÁ A LOS DOS LADOS', tutC_relieve: 'VOLÁ RASANTE A 5 METROS DEL SUELO O MENOS POR {n} SEGUNDOS', tutC_marca: 'MARCÁ UN PUNTO EN EL MAPA', tutC_marcaBase: 'MARCÁ LA BASE COSTERA EN EL MAPA', tutC_baseIslas: 'ROMPÉ LA BASE COSTERA', tutC_deshiela: '¡LISTO! AHORA BAJÁ AL RAS DEL MAR PARA DERRETIR EL HIELO', tutC_aciertos: 'APRETÁ CUANDO LA AGUJA PASA POR EL AMARILLO', tutC_activaRas: 'APRETÁ EN EL AMARILLO', tutC_soltaRas: 'SOLTALO: PICÁ O MANTENÉ LA POTENCIA', tutC_chancha: 'LLAMÁ A LA CHANCHA', tutC_chanchaEspera: 'ESPERÁ QUE LLEGUE LA CHANCHA', tutC_chanchaCarga: 'UBICATE EN POSICIÓN DE CARGA Y QUEDATE QUIETO HASTA LLENAR EL TANQUE',
    tutC_chafitas: 'LARGÁ LAS CHAFITAS', tutC_misFrente: 'ESQUIVÁ {n} SIDEWINDER DE FRENTE', tutC_misCola: 'FRENÁ PARA ESQUIVAR EL MISIL', tutC_mortal: 'MORTAL: FRENÁ, SUBÍ Y BAJÁ', tutP_frena: 'FRENÁ', tutP_subi: 'SUBÍ', tutP_baja: 'BAJÁ', tut_rompe: '¡AHORA! ¡FRENÁ!',
    tutC_verMandos: 'PAUSA: TODOS LOS MANDOS', tutC_eyecta: 'EYECTARSE', tutC_tonel: 'TONEL: 2 TOQUES BIEN RÁPIDOS PARA EL MISMO LADO', tutC_suelta: 'SOLTÁ LA BOMBA SOBRE EL BUQUE', tutC_sueltaBase: 'SOLTÁ LA BOMBA SOBRE LA BASE COSTERA', tutC_hunde: 'PEGALE AL BUQUE', tutC_escapa: 'ESCAPÁ DE LA ZONA PEGADO AL AGUA',
    demoRasPerf: 'bajo, abajo de la raya naranja del altímetro: 4 segundos y entra el RASANTE', demoQueMisil: 'MISIL', demoQueBomba: 'BOMBA', demoAsiNo: 'ESTO NO', demoAsiSi: 'ESTO SÍ', mapaQue: 'QUÉ PODÉS HACER', mapaLegMover: 'Mover el cursor', mapaLegPunto: 'Pasar de lugar en lugar', mapaLegIr: 'Viaje rápido', mapaEnTierra: 'PRIMERO DESPEGÁ', mapaLegMarca: 'Marcar objetivo', mapaLegBorra: 'Borrar la marca', mapaLegVolver: 'Volver', demoBomba1: 'MANTENÉ LA MIRA', demoBomba1n: 'Mantené la altura y la mira de caída puesta hasta acercarte lo suficiente. No sueltes la mira.', demoBomba2: 'ESPERÁ EL VERDE', demoBomba2n: 'Cuando llegue el momento, en la mira aparece un dibujo verde: ahí hay que lanzar. No sueltes la mira.', demoBombaClic: 'SOLTAR', demoBombaMant: 'MANTENER', bl_baja: 'BAJÁ', bl_subi: 'SUBÍ', bl_excelente: 'EN LA MIRA', bl_faltaRadar: 'FALTA UBICARLO CON EL RADAR', ctrlTallerUno: 'Mandarlo a la base', ctrlTallerPad: 'A la base, los que fallan', bl_der: 'DERECHA', bl_izq: 'IZQUIERDA', demoBomba3: 'LANZÁ RÁPIDO', demoBomba3n: 'Lanzá sin haber soltado la mira desde el principio.', demoRas1: 'RASANTE PERFECTO', demoRas1n: 'Mantené altura bajo los {m}\nmetros durante {n} segundos\nhasta llenar la barra.', demoRas2: 'ACERTÁ LA ZONA', demoRas2n: 'Presioná cuando pase\npor la zona amarilla.', demoRas3: 'JUNTÁ CARGAS', demoRas3n: 'Un acierto = una carga.\nCon todas, el radar te pierde\ny el cañón tira solo.', demoRas3ok: '¡RASANTE!\nVos esquivá.', demoRasAzul: 'el azul', demoRasAguja: 'la aguja', demoRasReloj: 'lo que te queda', demoRasAhora: '¡AHORA!', demoRasEspera: 'esperá el amarillo…',
    semTitulo: 'RECORRIDO DE BOMBA', semLejos: 'LEJOS', semPrepara: 'PREPARATE', semSolta: '¡SOLTÁ!', semTarde: 'TARDE', semSubi: 'SUBÍ', semBaja: 'BAJÁ',
    mandoTituloPad: 'El joystick', mandoTituloHotas: 'El HOTAS', hotasPalanca: 'Palanca', hotasRocker: 'Rocker', hotasStick: 'Stick', hotasGatillo: 'Gatillo', hotasTwist: 'Twist', ctrlHatMira: 'Mover la mira', mandoTituloKb: 'El teclado', mandoNota: 'Pausa > Controles', mandoR3: 'R3: LANZAR BOMBA', mandoR3Freno: 'R3: FRENO', mandoR3Gun: 'R3: DISPARO  ·  CON LB: BOMBA', mandoL3Freno: 'L3: FRENO  ·  R3+L3: RASANTE', mandoR3Gas: 'R3 + ▲ ▼: POTENCIA', mandoL3: 'L3: CORTAR RASANTE', mandoSinUso: 'Sin uso', mandoStick: 'Stick', mandoCruz: 'Cruz',
    tutC_pausa: 'CERRÁ LA PAUSA PARA SEGUIR', tutC_tren: 'BAJÁ EL TREN', tutC_aterriza: 'TOCÁ LA PISTA',
    tutC_rompe: 'ROMPÉ {n} GLOBOS A LOS TIROS', tutC_calienta: 'TIRÁ HASTA QUE SE TRABE Y DEJALO ENFRIAR',
    tutC_moviles: 'ROMPÉ O ESQUIVÁ {n} GLOBOS QUE SE MUEVEN', tutC_despeja: 'ROMPÉ O ESQUIVÁ {n} GLOBOS', tutC_harrier: 'DERRIBÁ {n} HARRIERS',
    foco_temp: 'TEMPERATURA', foco_momentum: 'CONCENTRACIÓN',
    exoT_motor: 'MOTOR', exoT_busca: 'BUSCADOR', exoT_busca1: 'BUSCANDO', exoT_fijo: 'BLANCO FIJO', exoT_corrige: 'CORREGÍ', exoT_techo: 'RADAR', exoT_blanco: 'AL BLANCO',   // el tablero del Exocet (render/tablero_exocet.js)
    foco_vel: 'VELOCIDAD', foco_horizonte: 'HORIZONTE', foco_alt: 'ALTURA', foco_gas: 'POTENCIA', foco_salud: 'SALUD',
    foco_nafta: 'COMBUSTIBLE', foco_canon: 'CAÑÓN', foco_rack: 'ARMAS', foco_chancha: 'CHANCHA', foco_mach: 'MACH', foco_brujula: 'BRÚJULA', foco_radar: 'ZONA DE RADAR', foco_semaforo: 'RECORRIDO DE BOMBA', foco_ruta: 'RUTA', foco_seguir: 'SEGUIR',
    pauseMusica: 'Música', pausePista: 'Tema',
    tutFinEtapa: '¡ETAPA COMPLETA!', tutFinTodo: '¡TUTORIAL COMPLETO!', tutConsejos: 'CONSEJOS', tutProxima: 'PRÓXIMA ETAPA: {n} · {name}',
    tutSinGolpes: 'Sin un solo golpe. El Turco no tiene nada que arreglar.', tutGolpes: 'Golpes en la chapa: {n}',
    tutC_despega: 'POTENCIA +60 % Y DESPEGÁ', tutP_mas60: '+60 %', tutP_despega: 'DESPEGÁ', tutP_mas50: '+50 %', tutP_turbo: 'MANTENÉ LA POSCOMBUSTIÓN', tutP_menos50: '-50 %: CARGÁ', tutP_mas200: '+200 M', tkSinPista: 'SIN PISTA - A LA CABECERA',
    tutC_subi: 'SUBÍ HASTA UNOS {n} METROS', tutC_subeAgua: 'ESTÁS ROZANDO EL AGUA: SUBÍ UN POCO', tutC_baja: 'ANDÁ POR DEBAJO DE LOS {n} METROS', tutC_rasante: 'RASANTE -5 M', tutC_bajaRas: 'BAJÁ -{n} M', tutSegs: 'SEGS', tutC_libre: 'LIBRE · PAUSA PARA TERMINAR', pauseTerminar: 'Terminar etapa', dlgContinuar: 'PRESIONÁ CUALQUIER TECLA PARA CONTINUAR', tutReencare: 'OTRA PASADA', tutReencareSub: 'TOMÁ DISTANCIA · CON LA CONCENTRACIÓN TENÉS MÁS TIEMPO PARA APUNTAR',
    tutC_esquivar: 'DESLIZATE A CADA LADO, SOSTENIDO', tutC_rolarIzq: 'ROLÁ A LA IZQUIERDA Y SOSTENÉ', tutC_rolarDer: 'AHORA ROLÁ A LA DERECHA Y SOSTENÉ', tutC_pasa: 'PASÁ {n} OLAS', tutC_pasaMar: 'ESQUIVÁ {n} OLAS O PÁJAROS', tutC_volveRas: 'VOLVÉ A VUELO RASANTE: 5 METROS O MENOS', tutC_mantene: 'MANTENÉ LA ALTURA', tutC_aleja: 'ESCAPÁ AL RAS DEL AGUA, LEJOS DEL RADAR',
    tutC_turbo: 'PRENDÉ LA POSCOMBUSTIÓN', tutC_turboReg: 'POTENCIA ARRIBA DEL 50 % Y PRENDÉ LA POSCOMBUSTIÓN', tutC_cargaTurbo: '-50 %: CARGÁ', tutBien: 'BIEN', tutEtapaOk: 'ETAPA COMPLETA',
    tutEtapa: 'Etapa {n}', tutCerrada: 'Terminá la etapa anterior para abrirla',
    modeCampaign: 'Historia', modeSurvival: 'Por la Patria', modeCycle: 'Ciclo de Muerte',
    modeCampaignDesc: 'Misiones reales y campañas de la guerra', modeSurvivalDesc: 'Puntaje infinito hasta morir',
    modeCycleDesc: 'Objetivos aleatorios, dificultad creciente',
    modeArena: 'Minutos Sagrados', modeArenaDesc: 'Batallas aleatorias',
    // JUEGO RAPIDO: la puerta a todo lo que se juega SIN guion. La lista de arriba tenia seis
    // filas y cuatro eran modos sueltos; ahora el menu principal ofrece una decision (historia o
    // partida suelta) y la eleccion del modo suelto vive un nivel adentro.
    // ATRAS: la salida de un submenu, VISIBLE. ESC y el boton B ya volvian, pero eso hay que saberlo
    menuBack: 'Atrás', menuBackDesc: 'Volver al menú principal',
    modeQuick: 'Arcade', modeQuickDesc: 'Partidas sueltas, sin historia',
    quickTitle: 'Arcade',
    modeDev: 'Modo DEV', modeDevDesc: 'Pruebas, cinemáticas, maniobras y misiones sueltas', devTitle: 'Modo DEV',
    // MODO PRUEBAS (docs/proyecto/COMO_PROBAR.md §4): el catalogo de MOMENTOS. Los titulos de cada
    // momento NO estan aca — viven en data/pruebas.js, como los nombres de campaña, porque son
    // rotulos de una herramienta de autor. Aca esta el MARCO, que si es pantalla del juego.
    modePruebas: 'Pruebas', modePruebasDesc: 'El catálogo de momentos, sin jugar hasta llegar',
    pruebasTitle: 'Pruebas  ·  Elegí un momento',
    prBadge: 'Prueba',
    prSecMision: 'La misión entera', prSecClimax: 'Los clímax', prSecCola: 'La cola y el numeral', prSecDestr: 'La destrucción',
    prSecAgua: 'El agua y el clima', prSecPoder: 'Los poderes', prSecHorno: 'El horno: Blender o Three.js', prSecHistoria: 'La historia',
    prSecCallejon: 'El callejón', prSecBuques: 'Los buques', prSecViejas: 'Ideas viejas',
    // CINEMATICAS (docs/sistemas/PLAN_DIRECTOR_CINEMATICAS.md): la puerta hermana de PRUEBAS. Los
    // titulos de cada cinematica tampoco estan aca — viven con su timeline, en data/cines.js.
    modeCines: 'Cinemáticas', modeCinesDesc: 'Reproducir una cinemática suelta, sin jugar hasta ella',
    modeManiobras: 'Maniobras', modeManiobrasDesc: 'Cada pirueta del catálogo, en sus tres presentaciones',
    cinesTitle: 'Cinemáticas  ·  Elegí una',
    mvTitle: 'Maniobras  ·  Elegí una',
    mvVarsTitle: 'Cómo la querés ver',
    mvVarsBack: 'Volver a la lista de maniobras',
    cinBadge: 'Cinemática',
    // EL SELECTOR DE MISIONES (docs/proyecto/PLAN_MISIONES_FASES.md §1, fase S1). Los nombres y
    // las fechas de las misiones NO estan aca — viven en data/missions.js, que ya es su casa. Aca
    // esta el MARCO: el rotulo de la pantalla y el pie del toggle de historia.
    modeMisiones: 'Cuaderno Mateo - misiones', modeMisionesDesc: 'Volar una misión suelta, sin campaña alrededor',
    modeSmallMusica: 'Small con música', modeSmallMusicaDesc: 'La prueba small con la música en capas siguiendo la intensidad',
    misTitle: 'Misiones  ·  Elegí una y volala suelta',
    misClimaxNo: 'Solo pasillo',
    misLibreta: 'Libreta del Pichón  ·  {n}/{m} mejoras a esta altura de la campaña',
    misLibretaVacia: '(sin mejoras: el avión de fábrica, con el tonel clásico)',
    misModoLbl: '[H]',
    misModo_juego: 'Misión',
    misModo_cine: 'Cinemáticas',
    misModo_ambas: 'Cine + Misión',
    misModo_radio: 'Diálogos en vuelo',
    optRadioUI: 'Radio en vuelo', optRadioToast: 'Toast (una línea)', optRadioPanel: 'Panel (últimas 4)',
    optHudAuto: 'Tablero', optHudFijo: 'Completo', optHudPorDemanda: 'Por demanda',
    misRadioHud: 'DIÁLOGO {n}/{m}  ·  AL {p}% DE LA MISIÓN  ·  TECLA: EL QUE SIGUE  ·  ESC: SALIR',
    modePasada: 'Pasadas Mortales', modePasadaDesc: 'A ras, saltar, soltar y salir',
    modeHint: 'flechas: elegir   ENTER / tocar: confirmar', modeHintPad: 'cruceta: elegir   ✕: confirmar',
    portLabel: 'Puerto', bargeDown: 'BARCAZA DESTRUIDA', reached: 'alcanzados',
    continuePrompt: 'Continuar',
    // el par de la caja de historia: ANTERIOR / SIGUIENTE. `continuePrompt` es otra cosa —
    // el 'apreta para seguir' de las pantallas de puntaje— y por eso son dos claves y no una.
    nextPrompt: 'Siguiente', libroSaltar: 'Saltar',
    backPrompt: 'Anterior',
    mom_title: 'M O M E N T U M', mom_hint: 'MANTENÉ LA MIRA EN LA ZONA Y DISPARÁ [X]',
    mom_pass: 'PASADA {n}/{m}', mom_clear: 'PASADA COMPLETA!', mom_next: 'PRÓXIMA PASADA >>',
    // ARENA: el asalto volado en 3D (climax con three.js; sin 3D rige el momentum clasico)
    arena_hint: 'POTENCIA [W] · PICADA [S] · VIRÁ [A]/[D] · FRENO [G] · MEDIA VUELTA [W][S][S] · ENERGÍA [3] · [X] FUEGO · [Z] PINTA Y SOLTÁ',
    arena_uturn: 'MEDIA VUELTA', arena_sweet: 'GIRO CORTO', arena_reload: 'PASADA LIMPIA  ·  +1 BOMBA',
    // reparto de energia (S1): los nombres son cortos porque comparten renglon con el tablero
    arena_pip_eq: 'EQUILIBRADO', arena_pip_mot: 'MOTOR', arena_pip_arm: 'ARMAS',
    // el latido (E6): la ventana de castigo y el aviso de defensa cercana
    arena_open: '! AL DESCUBIERTO !', arena_bubble: 'DEFENSA CERCANA',
    arena_msl: '! MISIL !',
    arena_low: '! EL MAR — ARRIBA !',
    arena_sunk: 'BUQUE FUERA DE COMBATE!', arena_squad: 'ESCUADRILLA',
    arena_v1: 'CABINA', arena_v3: 'TERCERA PERSONA',
    avionBloqueado: 'Próximamente', avionNoDisponible: 'No disponible',
    // ---------- EL PULSO (el climax como prueba de destreza) ----------
    // Sin acentos ni Ñ: la fuente del juego no los tiene (regla del repo).
    pulso_ya: 'AHORA', pulso_soltar: 'SOLTAR',
    pulso_ok: 'BLANCO ALCANZADO',
    pulso_pasaste: 'TE PASASTE DE LARGO', pulso_otra: 'ENCARANDO DE NUEVO',
    pulso_fallo_err: 'SE TE FUE LA MANO', pulso_fallo_t: 'SE TE PASÓ EL TIEMPO',
    optMach: 'Transónico', optMach_off: 'no', optMach_vapor: 'solo vapor', optMach_todo: 'vapor + cono',
    pulso_pasadas: 'PASADAS', pulso_flechas: 'FLECHAS', pulso_cruceta: 'CRUCETA', pulso_fallas: 'FALLAS',
    pulso_ataque: 'PULSO DE ATAQUE',
    pulso_fallo_fin: 'EL BUQUE SIGUE AHÍ',
    exocet_errado: 'EL EXOCET SE DESVIÓ', exocet_lejos: 'EXOCET FUERA DE ALCANCE', exocet_lejos_sub: 'A {km} km · SE SUELTA A 55 km (30 MILLAS)',
    exocet_atiro: 'EXOCET A TIRO', exocet_atiro_sub: 'LANZALO CUANDO QUIERAS',
    // EL LANZAMIENTO DEL EXOCET (23/11, el autor): el aviso de la zona, la ventana y la pantalla de configuracion
    exo_aviso: 'HALCÓN 2: El Invencible está por entrar en rango. Prepará el Exocet.',
    // EL SHEFFIELD (26/11): PATRIA 2 no sabe que buque es — el Neptune paso contactos, no nombres
    exo_aviso_flota: 'HALCÓN 2: La flota está por entrar en rango. Prepará el Exocet.',
    // (26/11, el autor: "un dialogo in game que avisa EL NEPTUNE DIO LA POSICION EXACTA"; la cara es la radio de Condor)
    libro_r1_neptune: 'BASE: El Neptune dio la posición exacta. La flota está en la zona azul.',
    exo_enrango: 'HALCÓN 2: ¡En rango! ¡Lanzá el Exocet!',
    exo_apura: 'HALCÓN 2: ¡Lanzá ya, que nos pasamos!',
    exo_zona: 'ZONA DE LANZAMIENTO', exo_zona_sub: 'MIRA DE BOMBA Y SOLTAR: LANZA EL EXOCET',
    exo_titulo: 'LANZAMIENTO DE EXOCET', exo_sub: 'SETEÁ LAS COORDENADAS DEL BUQUE PARA LANZARLO',
    exo_item_distancia: 'DISTANCIA', exo_item_rumbo: 'RUMBO', exo_item_altura: 'ALTURA',
    exo_dist: 'BUQUE A {km} KM', exo_lejos: 'LEJOS: {n} PASOS', exo_medio: 'MEDIA DISTANCIA: {n} PASOS', exo_cerca: 'CERCA: {n} PASOS',
    exo_sens_busc: 'BUSCADOR', exo_sens_iner: 'INERCIAL', exo_sens_alt: 'ALTÍMETRO', exo_sens_motor: 'MOTOR',
    exocet_sin_blanco: 'EXOCET SIN BLANCO', exocet_sin_blanco_sub: 'TODAVÍA NO HAY UN BUQUE UBICADO', exocet_ubica: 'PRENDÉ EL RADAR EN LA ZONA AZUL', exo_ubicado: 'BLANCO UBICADO', exo_ubicado_sub: '{n} · YA PODÉS LANZAR', exo_lista: 'LISTA', exo_listo: 'LISTO', exo_lanzar: 'LANZAR', exo_prep: 'PREPARADOS', exo_listos: 'LISTOS', exo_ya: '¡YA!', exo_espera: 'ESPERÁ EL AVISO DE HALCÓN 2',
    death_exocet_tarde: 'Te pasaste de la zona de lanzamiento sin lanzar el Exocet',
    death_sin_contacto: 'Pasaste todas las zonas de búsqueda sin encontrar la mancha',
    death_sin_humo: 'Te quedaste sin bengalas de humo con balsas sin marcar',
    que_sin_humo: 'Las bengalas de humo son contadas. Soltala adentro de la cúpula azul o con las balsas adelante: así marca seguro.',
    que_sin_contacto: 'El radar ve más lejos cuanto más alto vuela el avión: al ras, el horizonte tapa todo. En cada zona hay que subir y darle tiempo al barrido, aunque el radar falle y haya que esperar que recargue.',
    hist_neptune: 'El 3 de mayo, poco después de las 9, el Neptune 2-P-111 vio una mancha de aceite de unos 300 metros de ancho volando bajo un techo de nubes a 150 metros. Desde ahí abrió una búsqueda en cuadrados hasta encontrar las balsas.',
    pulso_why: 'Se te fue la pasada',
    // EL PREMIO (Q3): los sellos, como muere cada zona y como muere cada clase de buque
    pulso_s_limpio: 'SIN UN ERROR', pulso_s_rapido: 'MANO DE RELÁMPAGO', pulso_s_bravo: 'ZONA BRAVA',
    pulso_c_t42: 'EL DESTRUCTOR SE VA DE POPA', pulso_c_t21: 'LA FRAGATA ESCORA A BABOR',
    pulso_c_log: 'LA CARGA ARDE DE PROA A POPA',
    pulso_c_cv: 'LA CUBIERTA DE VUELO SE PARTE',
    res_pulso: 'EL PULSO', res_bombasExo: 'BOMBAS EN EL BLANCO',
    // la causa de la derrota del PULSO. Decia «Se acabaron las pasadas» — de cuando el fallo
    // costaba una pasada y habia tres intentos. Con un error que pierde, lo que paso es otra cosa.
    death_pulso: 'Erraste la mano, y el buque sigue flotando',
    death_exocet_errado: 'El Exocet se fue para cualquier lado',
    // LA SUELTA SOBRE EL BUQUE (data/blanco.js): el veredicto de cada bomba y el HUD de la pasada
    death_suelta: 'Se acabaron las pasadas y el buque sigue a flote',
    death_fallo_blanco: 'Erraste la suelta, y el buque sigue a flote',
    // LOS DOS MISILES (28/9): el del radar es el Sea Dart; el de la defensa cercana, el Sea Wolf
    death_seadart: 'Te alcanzó un Sea Dart', death_seawolf: 'Te alcanzó un Sea Wolf', death_seacat: 'Te alcanzó un Sea Cat',
    que_seacat: 'El Sea Cat es lento y lo guía un operador a mano: un quiebre hacia un costado cuando lo ves venir alcanza para sacártelo de encima.',
    hist_seacat: 'El Sea Cat era el misil más común de la flota británica. Subsónico y guiado a mano por un operador que tenía que ver el avión, los pilotos argentinos lo esquivaban seguido volando bajo y rápido.',
    que_seaslug: 'Te cruzaste con un Sea Slug en picada: mirá su sombra en el agua, ahí va a pegar, y no estés debajo cuando baje.',
    hist_seaslug: 'El Sea Slug era un misil antiaéreo de los destructores clase County. Contra aviones que volaban rasante servía poco, y en Malvinas se lo usó contra objetivos en tierra.',
    que_seadart: 'Subiste y el radar te vio: el Sea Dart castiga volar alto. Pegado al agua no te encuentra.',
    que_seawolf: 'El Sea Wolf no se esquiva volando bajo: hay que quebrar hacia un costado justo antes del impacto, entrar en su recarga, o cambiar de piloto para que persiga al otro.',
    // LA DEBILIDAD DEL SEA DART (8/10, el autor la trae de un piloto): la guia se cortaba a los dos segundos
    hist_seadart: 'El Sea Dart tenía un punto débil: dos segundos después del lanzamiento dejaba de recibir la posición del avión y seguía solo. Si veías el disparo —el humo de día, el fogonazo de noche—, había que esperar esos dos segundos, quebrar con violencia y largar chaff y bengalas para confundirlo.',
    hist_seawolf: 'El Sea Wolf de las fragatas británicas estaba hecho para blancos bajos. Su punto débil era la saturación: con varios aviones cruzándose, el sistema podía confundirse y no disparar.',
    // POR QUE PERDISTE (data/derrotas.js): lo que paso, y el dato de la guerra de ESE caso
    que_bomba_dormida: 'La bomba pegó en el casco pero no explotó: la soltaste demasiado cerca y la espoleta no alcanzó a armarse.',
    que_bomba_corta: 'La bomba cayó al agua antes de llegar al buque: la soltaste demasiado lejos o demasiado bajo.',
    que_bomba_larga: 'La bomba pasó por encima del buque: la soltaste demasiado cerca o demasiado alto.',
    que_bomba_costado: 'La bomba no cruzó el casco: venías corrido hacia un costado del buque.',
    que_bomba_averiado: 'Le pegaste, pero no alcanzó para hundirlo, y no quedaban aviones para otra pasada.',
    que_bomba_nada: 'Pasaste sobre el buque sin soltar la bomba, y no quedaban aviones para otra pasada.',
    que_pulso: 'La secuencia se cortó antes de soltar, y el buque siguió navegando.',
    que_exocet_errado: 'El Exocet no se apunta: antes de soltarlo se le cargan la distancia y el rumbo del blanco que marcó el radar. Con los datos mal cargados vuela recto, rozando el agua, hacia un punto donde no hay nada.',
    hist_exocet: 'Los Super Étendard volaban al ras con el radar apagado, subían unos segundos para que el Agave marcara el blanco, le pasaban los datos al Exocet y lo soltaban a 20 o 30 millas. El misil volaba solo, a pocos metros del agua, y recién al final encendía su propio radar.',
    que_pasada: 'Ninguna pasada lo hundió, y no quedaron aviones en la escuadrilla.',
    que_mar: 'Tocaste el agua. A esa altura no hay margen: un par de metros de más y el mar te traga.',
    que_tierra: 'Te estrellaste contra el terreno: el relieve subió más rápido que el avión.',
    que_choque: 'Chocaste con algo en el camino. Volando tan bajo, cualquier obstáculo es mortal.',
    que_palos: 'Pasaste demasiado bajo sobre el buque y te llevaste sus mástiles.',
    que_estallido: 'Atravesaste una explosión recién nacida. Si explota y después pasás, es solo humo: hay que darle un instante.',
    que_aire: 'Chocaste contra otra aeronave.',
    que_misil: 'Te alcanzó un misil: volando alto quedaste a la vista de los radares.',
    que_pintado: 'Subiste demasiado y el radar te vio: ahí arriba ya no hay donde esconderse.',
    que_fuego: 'Te alcanzó el fuego antiaéreo.',
    que_popa: 'Te alejaste en línea recta y el artillero de popa te acomodó la puntería.',
    que_45: 'Volaste derecho hacia el buque y el cañón de 4,5" te encuadró: la salva camina sobre tu rumbo. Quebrá entre salva y salva, o cañoneá la torre.',
    que_caza: 'Un Sea Harrier se te puso en la cola y no lo pudiste sacar de encima.',
    que_aden: 'La metralla del Harrier te fue comiendo la salud. Cuando te empieza a tirar, está por lanzarte el misil: preparate para maniobrar.',
    que_sidewinder: 'El misil te siguió hasta alcanzarte. La próxima, esquivalo con una maniobra o con poscombustión, quebrando de lado a lado.',
    que_nafta: 'El tanque se vació antes de volver.',
    hist_bomba: 'En Malvinas muchas bombas no explotaban o no daban directo en el blanco: los aviones no tenían sistemas modernos de puntería y todo dependía de la habilidad del piloto.',
    hist_bomba_dormida: 'Varias bombas argentinas atravesaron buques británicos sin estallar: lanzadas tan bajo, la espoleta no tenía tiempo de armarse.',
    // LAS DOS BOMBAS (data/bombas.js): el dato curioso de cada una — el origen (pedido del autor 29/9)
    hist_bomba_mk17: 'Dato curioso: las MK-17 de 500 kg eran bombas de origen inglés. Grandes y difíciles de embocar volando al ras, muchas pegaron en buques británicos y no detonaron, o detonaron después. Los pilotos le decían «la Bombola».',
    hist_bomba_brp: 'Dato curioso: las BRP-250 eran bombas de origen español. Más chicas que las MK-17, les rehicieron las espoletas en dos semanas, y desde el 25 de mayo prácticamente todas las bombas de la Fuerza Aérea explotaron.',
    hist_bomba_snakeye: 'Dato curioso: la MK-82 Snakeye de la Armada abría unas aletas al soltarse y frenaba en el aire: el avión se alejaba antes de la explosión, y por eso se podía soltar más bajo.',
    bomba_ficha: 'BOMBA DEL BUQUE: {n} · {kg} KG · {o}',
    hist_mar: 'Los pilotos volaban a menos de 15 metros sobre el mar para no aparecer en los radares de la flota. Un error mínimo era fatal.',
    hist_tierra: 'Sobre las islas se volaba pegado al relieve, entre cerros y valles, para esconderse de los radares y los misiles.',
    hist_choque: 'Volar rasante obligaba a pasar a metros de mástiles, antenas y cables, a más de 800 km por hora.',
    hist_palos: 'Después de soltar, los pilotos tenían que saltar por encima del buque: los mástiles y las antenas eran un enemigo más.',
    hist_estallido: 'Volando tan bajo, la propia bomba era un peligro: soltada demasiado cerca, el avión podía pasar por su explosión. Por eso existían las bombas frenadas, que caían más lento y daban tiempo a alejarse.',
    hist_misil: 'Los destructores británicos llevaban el misil Sea Dart, de largo alcance: volar pegado al agua era la forma de escaparle a su radar. Cerca de la flota, en cambio, esperaban el Sea Wolf y el Sea Cat.',
    hist_fuego: 'Buques y tropas en tierra respondían con cañones, ametralladoras y misiles portátiles. El cielo sobre San Carlos era una pared de fuego.',
    hist_popa: 'Después de atacar, los pilotos zigzagueaban al escapar para no darle un blanco fácil a los artilleros del buque.',
    hist_45: 'El cañón de 4,5 pulgadas de las fragatas y destructores británicos tiraba también contra aviones: sus salvas levantaban columnas de agua delante de los atacantes que venían al ras.',
    hist_caza: 'Los Sea Harrier, armados con misiles Sidewinder de última generación, fueron la mayor amenaza para los aviones argentinos.',
    hist_nafta: 'Las bases estaban a unos 700 km: cada misión se volaba al límite del combustible, y los KC-130 Hercules reabastecían en vuelo para que los aviones pudieran volver.',
    hist_eyeccion: 'En el agua del Atlántico Sur, a pocos grados, un piloto eyectado tenía minutos para ser rescatado.',
    death_popa: 'Te alcanzó la artillería de popa: mostraste la panza',
    death_45: 'Te alcanzó el cañón de 4,5": volaste derecho',
    cap_aviso: 'PUMA: Patrulla adelante. Abajo, que no nos vean.', cap_vio: 'PUMA: Nos vieron. Harrier en la cola.',
    sena_ok: 'SANO', sena_dano: 'AVERIADO', sena_fuga: 'PERDÉS COMBUSTIBLE', sena_casa: 'A CASA', sena_chancha: 'A LA CHANCHA',
    // EL PACK DE SEÑALES (data/senales.js): lo que dice cada gesto tuyo
    senal_entendido: 'ENTENDIDO', senal_panza: 'MIRAME LA PANZA', senal_abajo: 'MÁS ABAJO', senal_rompo: 'ROMPO POR ACÁ', senal_alerta: '¡ALERTA!',
    death_palos: 'Te llevaste los palos del buque',
    death_estallido: 'Te metiste en la explosión', death_onda: 'La onda expansiva te derribó',
    bl_hundido: '¡HUNDIDO!', bl_averiado: 'AVERIADO', bl_dormida: 'NO DESPERTÓ', bl_falla: 'NO EXPLOTÓ', bl_fallacaida: 'NO EXPLOTÓ', bl_tarde: 'EXPLOTÓ TARDE',
    bl_corta: 'CORTA', bl_larga: 'LARGA', sq_teBajo: '{c}', bl_cerca: '¡CERCA!', bl_pasada: '¡PASASTE!', bl_perdidos: 'PUNTOS PERDIDOS', exo_ciclo_sale: '¡EXOCET EN CAMINO!', itb_sale: '¡EXOCET DESDE TIERRA!', neptune_ubico: 'EL NEPTUNE LO UBICÓ', bl_reencare: 'SIGUE A FLOTE · OTRA PASADA',
    // LA CORRIDA DEL RASANTE (RAS_LIBRE, 15/12)
    ras_hielo: '¡RASANTE CONGELADO!', ras_erraste: 'ERRASTE', ras_apagado: 'SE APAGÓ', ras_juego: 'RASANTE · {s} S · {n} ACIERTOS', ras_cuenta: 'RASANTE · {s} S · {n} ROCES', ras_cuenta_sub: 'MEJOR CADENA ×{c}', ras_escudos: '+{n} ESCUDOS',
    rot_rasante: 'RASANTE', rot_mom1: 'CONCENTRACIÓN', rot_mom2: 'CONCENTRACIÓN MÁXIMA', rot_momMax: 'MÁXIMA',   // (29/11)
    rot_escapa: '¡ESCAPA!',   // (21/11: era ¡ESCAPEN YA!; sin tilde: la letra del rotulo grande no trae vocales acentuadas)
    // LOS DOS MENSAJES DE LA BOMBA (19/12, el autor via DEMO): primero si le pegaste, despues que paso
    rot_impacto: '¡IMPACTÓ!', rot_impactoExo: '¡IMPACTÓ EL EXOCET!', itb_radio: 'Se lanzó un misil Exocet desde tierra.', rot_estallo: '¡ESTALLÓ!', rot_noEstallo: '¡NO ESTALLÓ!', rot_atraveso: 'ATRAVESÓ EL OBJETIVO', rot_noImpacto: '¡NO IMPACTÓ!', rot_alAgua: 'CAYÓ AL AGUA', rot_enTierra: 'CAYÓ EN TIERRA',
    // (24/12, el autor: "Le erraste es el principal", "y debajo el texto blanco de qe sucedio") — core/guia_bomba.js
    rot_antes: 'LA SOLTASTE ANTES DE TIEMPO', rot_muyAntes: 'LA SOLTASTE MUCHO ANTES', rot_soltoTarde: 'LA SOLTASTE TARDE', rot_ibasBajo: 'IBAS MUY BAJO', rot_ibasAlto: 'IBAS MUY ALTO', rot_sinSoltar: 'TE PASASTE SIN SOLTAR', rot_noSalio: '¡NO SALIÓ!', rot_sinMira: 'FALTÓ MANTENER LA MIRA',
    rot_larga: 'PASÓ POR ENCIMA', rot_corta: 'SE QUEDÓ CORTA', rot_costado: 'PASÓ POR EL COSTADO', rot_masAlto: 'LA ESPOLETA REQUIERE MÁS ALTURA',
    // (24/12, el autor: "todo tiene que quedar explicado brevemente en el texto blanco") — core/blanco.js `cuentaGolpe`; la E, contra una estructura
    rot_subArde: 'EL BUQUE QUEDÓ ARDIENDO', rot_subArdePaso: 'ARDE Y ABRIÓ PASO', rot_subArdeCiego: 'ARDE, PERO NO HAY PASO', rot_subFlotaPaso: 'LO AVERIÓ Y ABRIÓ PASO', rot_subFlotaCiego: 'LO AVERIÓ, PERO NO HAY PASO', rot_subFlota: 'LO AVERIÓ, PERO SIGUE A FLOTE', rot_subTarde: 'TARDÓ, PERO REVENTÓ ADENTRO', rot_subAtraveso: 'ATRAVESÓ EL BUQUE Y CAYÓ AL MAR', rot_subPalo: 'ROMPIÓ EL MÁSTIL Y CAYÓ AL MAR', rot_subRadar: 'ROMPIÓ EL RADAR Y CAYÓ AL MAR', rot_subChimenea: 'ROMPIÓ LA CHIMENEA Y CAYÓ AL MAR', rot_subGrua: 'ROMPIÓ LA GRÚA Y CAYÓ AL MAR', rot_subCarga: 'ROMPIÓ UN CONTENEDOR Y CAYÓ AL MAR', rot_subAdentro: 'QUEDÓ ADENTRO DEL BUQUE', rot_subAltura: 'QUEDÓ ADENTRO: LE FALTÓ ALTURA', rot_subVacio: 'EL TANQUE VACÍO GOLPEÓ EL BLANCO',
    rot_subArdeE: 'EL BLANCO QUEDÓ ARDIENDO', rot_subFlotaE: 'LO DAÑÓ, PERO SIGUE EN PIE', rot_subAdentroE: 'QUEDÓ CLAVADA EN EL BLANCO', rot_subAlturaE: 'QUEDÓ CLAVADA: LE FALTÓ ALTURA',
    rot_erraste: '¡LE ERRASTE!', rot_fallaste: '¡FALLASTE!', rot_proximo: 'PRÓXIMO BLANCO', bl_trabada: 'BOMBA TRABADA', bl_destrabada: 'BOMBA DESTRABADA',
    bl_bloqueada: 'NECESITÁS UNA BOMBA PARA EL BUQUE',
    arena_out: '! FUERA DE LA ZONA DE COMBATE !', arena_auto: 'REENCARANDO AL BLANCO',
    // PASADA: el otro climax — a ras, saltar, soltar y salir (docs/sistemas/SPEC_MODO_PASADA.md).
    // El cartel de controles es el del arena MENOS lo que la pasada no tiene (media vuelta y
    // reparto de energia son sistemas del arena) y MAS lo suyo: la suelta.
    pasada_title: 'P A S A D A',
    pasada_hint: 'POTENCIA [W] · PICADA [S] · VIRÁ [A]/[D] · FRENO [G] · [Z] SUELTA',
    pasada_run: 'CORRIDA',
    // LA VENTANA DE SUELTA: las tres bandas y sus dos desenlaces con nombre propio. "NO DESPERTO"
    // es historico y le da titulo a la m6 del guion.
    pasada_band_dormida: 'DORMIDA', pasada_band_dulce: 'ARMA', pasada_band_alta: 'ALTA',
    pasada_dud: 'NO DESPERTÓ', pasada_sapito: 'EL SAPITO!',
    pasada_rearm: 'RISTRA NUEVA',
    // RF-15: el veredicto de TU pasada. Son las tres unicas formas de terminarla sin hundir al
    // buque, y cada una tiene que decirse distinto — fallar, rozar y quedarse seco no son lo mismo.
    pasada_miss: 'FALLASTE', pasada_hit: 'TOCADO, NO ALCANZÓ', pasada_dry: 'SIN COMBUSTIBLE',
    pasada_turn: 'TURNO DE {c}',
    rot_toma: 'Toma el mando',   // arriba del nombre del avion que entra (render/rotulo.js)
    optCambio: 'Cambio de piloto',
    pasada_tries: 'INTENTOS', pasada_fuel: 'COMB',
    pasada_why: 'Soltaste la ristra: una pasada, un avión',
    pasada_gate: 'PUERTA', pasada_reencare: 'R E - E N C A R E', pasada_axis: 'EN EL EJE!',
    pasada_turn_in: 'VIRÁ EN', pasada_turn_now: 'V I R Á   Y A',
    // P3 — la defensa. El aviso es humano o es el mundo: nunca un icono de lock-on.
    pasada_dart: 'LANZAMIENTO!', pasada_break: 'QUEBRÁ, {c}!', pasada_break_ok: 'LO PERDISTE',
    pasada_dart_radio: '{c}: TE SALIÓ UNO, QUEBRÁ!',
    // P7 — la oleada. Todo lo que dice la escuadrilla es RADIO: nombre propio, voz de compañero.
    pasada_wave_in: '{c} ENTRANDO', pasada_wave_hit: '{c} LE DIO!',
    pasada_wave_miss: '{c} SE PASÓ LARGO', pasada_wave_hurt: '{c} TOCADO, SE VUELVE',
    pasada_re_lat: 'VOLVISTE POR ABAJO', pasada_re_chan: 'VOLVISTE POR ARRIBA — MÁS COMBUSTIBLE',
    // EL CONTADOR DE SUELTA. "SIN LINEA" no es un error: es que el rumbo no cruza el buque y la
    // bomba caeria al agua sueltes cuando sueltes. Decirlo es mas util que no decir nada.
    pasada_cue: 'SUELTA EN', pasada_now: 'A H O R A', pasada_noline: 'SIN LÍNEA',
    pasada_ship: 'BUQUE',
    mom_destroyed: '{z} DESTRUIDO',
    zone_aa: 'CAÑÓN AA', zone_radar: 'RADAR', zone_bridge: 'PUENTE',
    zone_engine: 'MOTOR', zone_deposit: 'DEPÓSITO',
    // ---------- EL BANCO DEL PICHON (pantalla de mejora entre misiones) ----------
    upgTitle: 'El banco del Pichón', upgTitleLib: 'La libreta del Pichón',
    // EL HANGAR: la carga antes de despegar (PLAN_NAFTA_ALCANCE N7)
    cargaTitle: 'El hangar', cargaSub: 'Qué colgamos hoy',
    cargaKm: '{km} km de alcance', cargaBomba1: '1 bomba', cargaBombas: '{n} bombas', cargaVel: 'Velocidad {v}',
    cargaDesc_tanques_bomba: 'Llegás y volvés por tu cuenta. Una sola chance sobre el blanco.',
    cargaDesc_tres_bombas: 'Tres tiros al blanco. Sin la Chancha, no volvés.',
    cargaDesc_bomba: 'Liviano y rápido. El combustible no alcanza para blancos lejos.', cargaDesc_bomba_ala_centro: 'Dos tiros y todavía liviano. Sin tanques, el blanco tiene que estar cerca.',
    cargaSinChancha: 'En esta misión la Chancha no baja',
    upgRitual: '"Eso no se puede."  ...  "A ver. Mostrame."',
    upgRitualLib: '"...A ver, pibe. Mostrame."',
    // EL BANCO DE LOS MODOS SUELTOS (render/menus.js drawBanco)
    // LAS FALLAS (data/fallas.js) y VOLVER A LA BASE
    falla_avion: 'AVIÓN CON FALLAS', falla_esquirla: '¡ESQUIRLA!', falla_bomba: 'LA BOMBA NO SE DESPRENDE',
    falla_bomba_total: 'LAS BOMBAS NO SE DESPRENDEN', ch_sondaRota: 'TENÉS LA SONDA ROTA: NO PODÉS CARGAR.',
    base_ultimo: 'ES EL ÚLTIMO AVIÓN: NO SE PUEDE MANDAR A LA BASE',
    base_despegue: 'ESCUADRILLA CON FALLAS', falla_reloj: 'FALLA', sq_conFallas: 'CON FALLAS', sq_enReparacion: 'EN REPARACIÓN', sq_enCola: 'EN COLA',
    base_todos: '{n} CON FALLAS VUELVEN A LA BASE', base_nadie: 'NO HAY AVIONES CON FALLAS', hud_reparar: 'Y  REPARAR LOS {n} CON FALLAS', hud_reparar1: 'Y  REPARAR EL QUE TIENE FALLAS', hud_repararPad: '{b}  REPARAR LOS {n} CON FALLAS', hud_repararPad1: '{b}  REPARAR EL QUE TIENE FALLAS', hud_oleadaNv: 'NV.', base_va: 'VUELVE A LA BASE',
    base_va_sub: 'VUELVE REPARADO EN {s} S', base_vuelve: 'REPARADO Y LISTO',
    banco_titulo: 'Mejoras', banco_sub: 'Elegí una mejora para utilizar hasta el final del nivel',
    banco_rota: 'No se puede', banco_uso: 'De un uso',
    modeAlbum: 'Estampitas', modeAlbumDesc: 'Aprendé sobre lo que jugaste',
    // (13/12, el autor via FEEDBACK STEAM) AGRADECIMIENTOS: texto del autor, tal cual (render/menus.js drawGracias)
    modeGracias: 'Agradecimientos', modeGraciasDesc: 'A quienes hicieron posible este juego',
    gr_titulo: 'Agradecimientos', gr_url: '@malvinasdiaxdia',
    gr_l1: 'Gracias a la gente de @malvinasdiaxdia', gr_l2: 'El excelente trabajo que hicieron me motivó muchísimo a crear este juego.',
    gr_l3: 'Vayan a verlo. Es el mejor documental sobre Malvinas. Lejos.', gr_esp: 'Agradecimientos especiales',
    gr_pie: '[ESC]  Volver', gr_piePad: '◯  Volver',
    rankDesc: 'Los mejores pilotos de Steam', rankCRDesc: 'Tus mejores apuestas ganadas. No van a Steam',
    // LAS ESTADISTICAS DEL JUGADOR (21/12, render/menus.js drawEstadisticas)
    modeStats: 'Estadísticas', modeStatsDesc: 'Tus datos de vuelo y los mejores pilotos de Steam',
    est_titulo: 'Estadísticas', est_v_datos: 'Mis datos', est_sub: 'Todo lo que volaste, anotado en tu libreta',
    est_t_resumen: 'Resumen', est_t_libro: 'Libro de vuelo', est_t_arcade: 'Arcade', est_t_aviones: 'Aviones', est_t_records: 'Récords y curiosidades',
    est_puntos: 'Puntos totales', est_horas: 'Tiempo de vuelo', est_salidas: 'Salidas', est_cumplidas: 'Misiones cumplidas',
    est_libro: 'Libro de vuelo cumplido', est_estampitas: 'Estampitas', est_logros: 'Logros', est_tutorial: 'Tutorial',
    est_favorito: 'Avión más volado', est_desde: 'Anotado desde',
    est_c_mision: 'Misión', est_c_mejor: 'Mejor', est_c_tiempo: 'Mejor tiempo', est_c_cumplida: 'Cumplida',
    est_c_modo: 'Modo', est_c_larga: 'Más larga', est_c_km: 'Km', est_c_salidas: 'Salidas', est_c_avion: 'Avión', est_c_tiempo_av: 'Tiempo',
    est_aire: 'Aviones derribados', est_tierra: 'Blancos en tierra', est_harriers: 'Sea Harrier derribados', est_buques: 'Buques hundidos',
    est_disparos: 'Disparos', est_punteria: 'Puntería', est_ras: 'Rasante más alto', est_nivel: 'Nivel {n}', est_roces: 'Roces',
    est_esquives: 'Esquives', est_aterrizajes: 'Aterrizajes', est_perfectos: '{n} perfectos', est_eyecciones: 'Eyecciones', est_km: 'Km volados',
    est_vacio: 'Todavía no hay nada anotado. Salí a volar.', est_muestra: 'Datos de muestra',
    est_m_patria: 'Por la Patria', est_m_ciclo: 'Ciclo de Muerte', est_m_vientos: 'Destreza · Ambas', est_m_vientos_pasa: 'Destreza · Atravesar',
    est_m_vientos_tiro: 'Destreza · Disparos', est_m_vientos_paz: 'Vientos · Paz', est_m_contrarreloj: 'Contrarreloj', est_m_islas: 'Las Islas',
    rankTitulo: 'Ranking', rankTotal: 'Total', rankMision: 'Por juego', rankTodos: 'Todos', rankAvion: 'Por avión',
    rankTotalDesc: 'Todos los puntos que sumaste, en todas las salidas',
    rankSinSteam: 'El ranking necesita Steam abierto.', rankError: 'No se pudo leer el ranking. Probá de nuevo.',
    rankCargando: 'Cargando…', rankVacio: 'Todavía no hay nadie. ¡Sé el primero!',
    albumTitulo: 'Estampitas de Malvinas', albumCuenta: '{n} de {de} descubiertas', albumHint: 'Flechas · Recorrer     Q E · Sección     ESC · Volver', albumRotGuerra: 'En la guerra', albumRotFicha: 'La ficha', albumRotBuque: 'El buque', albumRotPaso: 'Lo que pasó', albumRotSalida: 'La salida', albumRotContexto: 'El contexto', albumPieRecorrer: 'Recorrer', albumPieSeccion: 'Sección', albumPieAmpliar: 'Ampliar', albumPieCerrar: 'Cerrar', albumPieVolver: 'Volver', albumProx: 'Próximamente', albumProxTxt: 'Esta salida todavía no se vuela', albumCat_temas: 'La guerra', albumCat_cartas: 'Cartas', albumCat_aviones: 'Aviones', albumCat_buques: 'Buques', albumCat_misiones: 'Misiones', albumCat_fauna: 'Fauna', chDondeArriba: 'ARRIBA {n} M', chDondeAbajo: 'ABAJO {n} M', chDondeDer: 'DER {n} M', chDondeIzq: 'IZQ {n} M', chDondeDist: 'A {n} M', albumRotJuego: 'En el juego', albumRotIslas: 'En las islas', albumBloqFauna: 'Todavía no lo viste volando sobre las islas',
    albumBloqCarta: 'Elegí esta carta en el banco de mejoras para destaparla', albumBloqTema: 'Todavía no lo viviste volando', albumBloqAvion: 'Completá una misión con este avión, o volalo un rato', albumBloqBuque: 'Hundilo, o completá la salida del libro de vuelo', albumBloqMision: 'Completá esta salida del libro de vuelo',
    albumNuevo: 'Nueva estampita', albumNuevas: '{n} nuevas', albumNueva: 'Nueva',
    banco_que: 'Qué hace', banco_1982: 'En 1982', banco_aire: 'En el aire', banco_leer: 'Abajo: leer',
    banco_hint: '< >  Mejoras     ENTER  Elegir', banco_hintPad: '◄ ►  Mejoras     ✕  Elegir', banco_hint_rota: '< >  Mejoras     Esta no se puede elegir', banco_hint_rotaPad: '◄ ►  Mejoras     Esta no se puede elegir',
    banco_g_armas: 'Armas', banco_g_defensa: 'Defensa', banco_g_alcance: 'Soporte', banco_g_poderes: 'Poderes',
    banco_g_piruetas: 'Pirueta', banco_g_taller: 'Taller', banco_g_inteligencia: 'Inteligencia',
    upgSub: 'Elegí una mejora', upgSub1: 'Tu primera mejora', upgCombo: 'Combo:', upgTecla: 'Tecla:',

    // ---------- EL PODER RASANTE (SPEC_PODER_RASANTE, tecla 6) ----------
    // LA RADIO ROTA (RF-05): la doctrina gritada. No es decoracion — es UNO de los cinco
    // elementos de identidad del §7, y el que dice de QUE escuadron es este poder.
    rasOn: 'RASANTE', rasOff: 'RASANTE — FIN', rasReady: '! RASANTE LISTO — [5] !',   // sin uso desde el 12/9: ahora es la lengueta LISTO
    rasante_call_1: 'Pegado al agua el radar de ellos no te ve.',
    rasante_call_2: '¡Abajo, {n}, abajo!',
    rasante_call_3: 'Ahí va. Como el Pichon lo dibujó.',
    // LA LECCION DEL SAPITO: la primera activacion de cada perfil, una vez y nunca mas. Es el
    // prologo hecho poder — la frase con la que el juego explico por que se vuela abajo.
    rasLeccion: 'La piedra no se hunde si va rápido y pegada al agua.',
    ras_no_chancha: 'La canasta está arriba. Primero soltá el ras.',
    ras_no_cita: 'Ahora no, {n}: tenés la manguera puesta.',
    upgHint1: 'ENTER / tocar: guardarla en la libreta', upgHint1Pad: '✕: guardarla en la libreta',

    // ---------- HISTORIA (campaña v0.0.1, GUION_2.md) ----------
    // Cada objeto es UNA pantalla. {title,paras} = cinematica; {level,obj} = tarjeta previa
    // al nivel. `img` es el cuadro del storyboard (assets/story/<img>.png, TODAVIA no
    // generado: el texto ya asume ese fondo). `style`: 'tierra' = cuaderno de Mateo,
    // 'carta' = block del padre. Dialogo como 'PERSONAJE: linea' (los IDs por linea de
    // SISTEMA_DIALOGO.md llegan con la pasada de voces).
    // APERTURA HISTORICA — reservada para la CAMPAÑA 2 (EL FANTASMA DEL MAR, data/campaigns.js).
    // Eran las cuatro primeras pantallas de storyM1 y abrian EL CUADERNO DE MATEO con una clase de
    // historia: esa campaña arranca donde arranca su historia (el arroyo, el padre y el hijo), no
    // en 1833. El relato de contexto entra donde SI hace falta — la campaña de la flota.
    storyC2Intro: [
      {
        img: 'INTRO_1', title: 'MALVINAS · 1982', paras: [
          'Desde 1833, la República Argentina mantiene un reclamo de soberanía sobre las Islas Malvinas.',
          'Durante casi ciento cincuenta años, ese reclamo continuó por vías diplomáticas.',
          'Pero en 1982, la historia cambiaría para siempre.']
      },
      {
        img: 'INTRO_2', title: 'ARGENTINA · MARZO DE 1982', paras: [
          'Argentina atravesaba uno de los momentos más difíciles de su historia.',
          'El país era gobernado por una dictadura militar encabezada por el teniente general Leopoldo Fortunato Galtieri.']
      },
      {
        img: 'INTRO_3', title: 'LA DECISIÓN', paras: [
          'En medio de una profunda crisis política, económica y social, la Junta Militar tomó una decisión que marcaría el destino de miles de argentinos.',
          'Recuperar las Islas Malvinas mediante una operación militar.']
      },
      {
        img: 'INTRO_4', title: 'OPERACIÓN ROSARIO · 2 DE ABRIL', paras: [
          'La Operación Rosario logró recuperar el control de las islas.',
          'Durante unas horas, gran parte del pueblo argentino creyó que el conflicto había terminado.',
          'No sería así: el Reino Unido respondió enviando una de las mayores flotas de guerra movilizadas desde la Segunda Guerra Mundial.']
      },
    ],
    storyM1: [
      {
        img: 'P1_2', title: 'AÑOS ANTES · UN ARROYO', paras: [
          'ESTEBAN: ¿Ves? Sapito. La piedra no se hunde si va rápido y pegada al agua. Con los aviones es igual: abajo de todo, rapidito, donde nadie te espera. Los valientes vuelan abajo, Mateo.',
          'MATEO: ¿Y no se caen?',
          'ESTEBAN: Se caen los que le tienen miedo a la tierra. Vos nunca le tengas miedo a la tierra.']
      },
      {
        img: 'P2_3', title: 'LA COCINA · MARZO DE 1982', paras: [
          'MATEO: Tres meses, pá. Hago la colimba, marcho un poco, y el año que viene estoy de vuelta arreglándote el Rastrojero.',
          'RADIO: ...tropas argentinas desembarcaron esta madrugada en las Islas Malvinas...',
          'La pava empieza a chiflar y nadie la saca del fuego.']
      },
      {
        img: 'P3_4', title: 'LO QUE UN PADRE PUEDE', paras: [
          'ESTEBAN: Moví todo. Llamé a todos. Un padre con galones cree que puede. No pude.',
          'CÓNDOR: Aldao. Su hijo ya está embarcado. Está en las islas. Lo siento.',
          'Le quedaba una sola manera de estar cerca: el cielo.']
      },
      {
        img: 'P4_1', style: 'tierra', title: 'EL CUADERNO DE MATEO', paras: [
          'Viejo: llegamos. Hace un frío que no tiene nombre: un frío que te entra por los huesos y se queda a vivir.',
          'Me traje el cuaderno y la birome. Los dibujos no te los mando: te los guardo. Cuando vuelva te los muestro de una y no te tengo que contar nada.',
          'Me acuerdo lo que me enseñaste del sapito. Yo acá estoy bien abajo, pegadito a la tierra. No me puedo caer más.',
          'Decile a mamá que llegamos bien y que hace menos frío del que dicen. Vos sabés por qué te lo pido. Mateo.']
      },
      {
        img: 'M1_3', title: 'RÍO GALLEGOS · LA LÍNEA DE VUELO', paras: [
          'PUMA: Bienvenido a la Plata, Tero. Regla número uno: pegado al agua el radar de ellos no te ve. Volás tan bajo que volvés con sal en las alas. Regla número dos: no hay. Con la uno alcanza.',
          'GITANO: Regla dos: el mate lo cebo yo. Regla tres: si no volvés, te lo cebo igual, pero solo. Y cebar solo es tristísimo, así que volvé.',
          'VASCO: (bajito) Siempre hacen chistes. Es la manera que tienen de rezar.']
      },
      {
        img: 'M1_5B', title: 'LA CASADA', paras: [
          'GITANO: Andá, mirala, Pichón. Está pegada adentro del locker. Esa mujer no es de nadie que esté solo: tiene dueño, y el dueño tiene charreteras.',
          'PICHÓN: ...Es hermosa.',
          'El Vasco se persigna, sube la escalerilla y no contesta. Nunca desmiente nada.',
          'CÓNDOR: Escuadrilla CAUQUÉN, autorizada pista dos. Buen vuelo.']
      },
      { level: 'CON SAL EN LAS ALAS', obj: 'Objetivo: dominar el vuelo rasante · Mar abierto' },
    ],
    epiM1: [
      {
        img: 'M1_7', title: 'TODOS VUELVEN', paras: [
          'Cinco estrellitas nuevas, una por avión. El Turco las pinta con pincel finito y la lengua afuera. No cuenta lo que baja: cuenta lo que vuelve.',
          'EL TURCO: La estrellita la pinto por vos, no por el avión.',
          'Por un rato, esto parece una aventura.']
      },
      {
        img: 'M1_9', style: 'tierra', title: 'CARTA DE MATEO', paras: [
          'Viejo: hoy conocí a un tipo, el cabo Correa. Correntino. Le dicen el Colorado. Me vio tiritando y me tiró una media de lana sin decir nada, como quien no quiere la cosa.',
          'No sé por qué, pero con él cerca tengo menos miedo. ¿Vos lo mandaste, no? No me mientas que te conozco, viejo. Gracias.',
          'Lo dibujé con capa, como un superhéroe. Te lo guardo para cuando vuelva. Te vas a reír. Mateo.']
      },
    ],
    storyM2: [
      {
        img: 'M2_1', title: 'LA BRECHA', paras: [
          'Ellos tienen misiles que piensan solos, radares que ven de noche, Sea Harriers de última generación. Los Fieles tienen aviones con más horas que un colectivo del interior, bombas de otra década y coraje.',
          'PUMA: Ellos tienen la máquina. Nosotros tenemos las manos. Vamos a volar tan bajo que la máquina no va a poder creer que alguien esté tan loco. Esa incredulidad es toda nuestra ventaja.',
          'ESTEBAN: ¿Y alcanza?',
          'PUMA: No. Pero es lo que hay, y lo que hay lo volamos con todo.']
      },
      { level: 'EL BAUTISMO DE FUEGO', obj: '1 de mayo de 1982 · Costa' },
    ],
    epiM2: [
      {
        img: 'M2_5', title: 'RASPADOS', paras: [
          'Vuelven todos, pero raspados. El Pichón aterriza con el avión agujereado y las manos temblándole.',
          'El Turco lo abraza sin decir nada y se pasa la noche remendando chapa a la luz de un farol. A la mañana, el avión tiene los agujeros parchados y una estrellita nueva.',
          'EL TURCO: ¿Ves? Esa no es del avión. Es tuya.']
      },
      {
        img: 'M2_8', style: 'tierra', title: 'CARTA DE MATEO', paras: [
          'Pá: hoy comimos una vez. Una. La comida está, pero no llega a nosotros. Hay un subteniente, Bordón, que tiene la carpa llena de cajas. Nosotros afuera, las cajas adentro.',
          'Igual te cuento una linda: como prohibieron la música en inglés, la radio pasa rock nacional todo el día. Los pibes cantaban en el pozo, pá. Cantábamos para no llorar y al final era lo mismo, pero cantado.',
          'A mamá contale que comemos bien. Que hay guiso, que hay pan. Contale eso, viejo, aunque sea mentira. Nosotros dos aguantamos la verdad. Mateo.']
      },
    ],
    storyM3: [
      {
        img: 'M3_1', title: '4 DE MAYO', paras: [
          'El día que el mundo se enteró de que la flota más poderosa podía sangrar: un misil argentino alcanza a un destructor británico.',
          'GITANO: ¡Le dimos! ¡A la Royal Navy le dimos, muchachos! ¡Argentina, carajo!',
          'PUMA: Veinte marinos, Gitano. Del otro lado hay pibes iguales a nosotros que hoy no vuelven. Alegrate de que nosotros sí. Y callate un minuto por los que no.']
      },
      {
        img: 'M3_2', title: 'LA GAMBETA', paras: [
          'GITANO: (después del minuto, casi para sí) Algún día se la vamos a ganar en algo que no mate a nadie. Un pibe nuestro va a agarrar una pelota y los va a gambetear a todos. A TODOS, Puma. Y ese día va a ser más grande que éste.',
          'PUMA: Ojalá la única guerra que nos quede sea esa.',
          'Orden de misión: ataque rasante a la escolta. Hoy sienten miedo ellos.']
      },
      { level: 'EL DÍA QUE SANGRÓ EL MAR', obj: '4 de mayo de 1982 · HMS SHEFFIELD' },
    ],
    epiM3: [
      {
        img: 'M3_6', title: 'PRIMERA GRAN VICTORIA', paras: [
          'En la base hay abrazos, alguien descorcha algo. En la radio quedó grabado el pánico inglés: "Low level! Low level! Here they come again!"',
          'Puma se aparta y se queda mirando el mar, sin sonreír. Cuando Puma no sonríe, hay que preocuparse.']
      },
      {
        img: 'M3_8', style: 'tierra', title: 'CARTA DE MATEO', paras: [
          '¡Viejo! Llegó la noticia del Sheffield y por primera vez vi a los pibes levantar la cabeza. El Colorado me apretó el hombro: "tu viejo anda ahí arriba, pibe. Seguro anda por ahí".',
          '¿Eras vos? No me contestes. Prefiero creer que sí.',
          'Y te cuento algo que no te dije en la despedida: cuando salga de acá me anoto en la escuela de aviación, pá. Quiero volar con vos. Quiero que un día la escuadrilla sea "Aldao y Aldao".',
          'Cuidate mucho. Volá bajo, como me enseñaste. Yo te espero acá, pegadito a la tierra. Mateo.']
      },
      {
        img: 'M3_HIST', title: 'HMS SHEFFIELD · 4 MAYO 1982', paras: [
          'Un Super Etendard de la Armada Argentina lanzó un misil Exocet que impactó el casco del destructor.',
          'Murieron 20 tripulantes. El fuego obligó a abandonar el buque.',
          'Fue el primer buque de guerra británico perdido en acción desde la Segunda Guerra Mundial.']
      },
    ],
    storyM4: [
      {
        img: 'M4_1', title: 'SAN CARLOS', paras: [
          'Los británicos desembarcan. El estrecho se vuelve una trampa de fuego antiaéreo que los propios pilotos bautizan, con humor de velorio, el Callejón de las Bombas. Hay que entrar ahí. Todos los días.',
          'PUMA: Es la boca del lobo. Entramos, soltamos, salimos. Nadie se hace el héroe: los héroes no llegan a cebar el mate de la tarde.']
      },
      {
        img: 'M4_2', title: 'POR EL HIJO DE ALGUIEN', paras: [
          'ESTEBAN: Puma. Mi hijo está en tierra. Cerca de acá.',
          'PUMA: Lo sé, Tero. Todos tenemos a alguien abajo. Cada barco que tocamos es una bomba menos cayéndole a los pibes. Volás por tu hijo. Volamos todos por el hijo de alguien.',
          'GITANO: ¿Vieron que hicieron un festival allá en Buenos Aires? Juntaron montañas de cosas para los pibes. Chocolates, cigarrillos, abrigo... Y nada. Eso digo. Juntaron.']
      },
      { level: 'EL CALLEJÓN DE LAS BOMBAS', obj: '21 de mayo de 1982 · HMS ARDENT' },
    ],
    epiM4: [
      {
        img: 'M4_EPI', title: 'EL PRECIO', paras: [
          'El Ardent arde. Victoria. Pero el avión del Vasco vuelve rozando el mar, con el tren de aterrizaje colgando como una pata quebrada. Toca pista de milagro.',
          'Esa noche nadie hace chistes. El Turco no pinta la estrellita del Vasco hasta el otro día, porque le temblaba el pulso.']
      },
      {
        img: 'M4_CARTA', style: 'tierra', title: 'CARTA DE MATEO', paras: [
          'Pá: hoy vi caer un avión nuestro a lo lejos. Recé para que no fueras vos y después me sentí una basura, porque el que cayó también era el hijo de alguien.',
          'Bordón hizo estaquear a dos pibes por "robar" comida. La comida era nuestra, pá. Los ató al descampado con este frío. Uno era el jujeño de la radio.',
          '¿Esto es la guerra o es otra cosa? Contra los ingleses todavía no disparé un tiro, pero contra el frío, el hambre y Bordón peleamos todos los días. Mateo.']
      },
      {
        img: 'M4_HIST', title: 'HMS ARDENT · 21 MAYO 1982', paras: [
          'La fragata fue atacada en oleadas sucesivas mientras cubría el desembarco en San Carlos.',
          'Murieron 22 tripulantes. Se hundió al día siguiente.',
          'Su comandante fue el último en abandonarla.']
      },
    ],
    storyM5: [
      {
        img: 'M5_1', title: 'LAS BOMBAS QUE NO DESPIERTAN', paras: [
          'Muchas bombas argentinas no explotan: se lanzan TAN bajo que no llegan a armarse en el aire. La espoleta necesita caída, y los pilotos no pueden dársela sin regalarse.',
          'GITANO: A ver si entendí. ¿Le pego, le pego BIEN, en el medio del casco... y no explota?',
          'PUMA: Para que arme, tenés que soltarla más alto. Y si soltás más alto, te bajan a vos.',
          'ESTEBAN: (mirando la bomba bajo el ala) Es como el sapito. La piedra va tan pegada al agua que no se hunde. El problema es que nosotros necesitamos que se hunda.']
      },
      {
        img: 'M5_2', title: 'EL CHISTE DE SIEMPRE', paras: [
          'GITANO: Entonces elijo pegarle y volver a cebar el mate. Que la bomba haga lo que pueda. Y si no vuelvo, Vasco, le avisás vos a tu casada, que con el coronel ya tiene práctica en dar malas noticias.',
          'VASCO: ...Callate, cordobés. (pero casi se ríe. Casi.)']
      },
      { level: 'LA BOMBA QUE NO DESPERTÓ', obj: '23 de mayo de 1982 · HMS ANTELOPE' },
    ],
    epiM5: [
      {
        img: 'M5_EPI', title: 'EL DE ALLÁ TAMBIÉN', paras: [
          'El Antelope explota de noche: una bomba dormida despierta mientras un artificiero británico intentaba desactivarla para salvar a su barco.',
          'Del otro lado, un hombre murió tratando de salvar a los suyos. Coraje inglés. El mismo coraje.',
          'VASCO: (mirando el resplandor lejano) Que Dios lo tenga. Al de allá también.']
      },
      {
        img: 'M5_CHANCHA', title: 'LA CHANCHA', paras: [
          'En el regreso, a Gitano no le cierra la cuenta de combustible. Viento de frente, tanque picado, la aguja bajando.',
          'GITANO: (por primera vez sin humor) Muchachos... no me da. No me da el combustible.',
          'Y de la nada, gorda, lenta, hermosa, aparece la Chancha: el Hércules reabastecedor que se mete donde no debe para darle de comer a un caza moribundo.',
          'LA CHANCHA: Tranquilo, cordobés. La Chancha no abandona a nadie. Tomá, servite.',
          'GITANO: (la voz quebrada) Te amo, gorda. Cuando volvamos te pinto entera de dorado.']
      },
      {
        img: 'M5_CARTA', style: 'tierra', title: 'CARTA DE MATEO', paras: [
          'Viejo: ¿te acordás del festival para juntar cosas para nosotros? Acá no llegó ni un chocolate. Llegó una revista vieja que decía "Estamos ganando". La usamos para taparnos del viento.',
          'El Colorado me mostró la foto de la hermana, toda gastada de tanto mirarla. "Cuando salgamos de ésta te la presento", me dijo. Me reí, pá. Hacía diez días que no me reía.',
          'Le pedí que cuando termine esto venga a casa. Asado en el fondo, vos contando mentiras de aviador, él contando mentiras de pescador. Tengo un amigo, pá. En el peor lugar del mundo, tengo un amigo. Mateo.']
      },
      {
        img: 'M5_HIST', title: 'HMS ANTELOPE · 23 MAYO 1982', paras: [
          'Dos bombas impactaron la fragata, pero no detonaron.',
          'Al intentar desactivar una, la bomba estalló. Murió el artificiero James Prescott.',
          'El incendio llegó a la santabárbara y el buque se partió en dos. Su silueta ardiendo se volvió una de las imágenes del conflicto.']
      },
    ],
    storyM6: [
      {
        img: 'M6_1', title: 'FIESTA PATRIA', paras: [
          'En la base alguien consiguió facturas, Dios sabe cómo, y el Turco preparó chocolate caliente en un tacho de aceite lavado. Hoy un barco cae de regalo para un país que allá lejos ni sabe sus nombres.',
          'PUMA: Hoy es 25, muchachos. Hoy le dedicamos uno a la Patria.',
          'GITANO: A la Patria patria, ¿eh? La de los pibes y las facturas. No a la de los despachos, que esos se consigan su propio barco.']
      },
      {
        img: 'M6_2', title: 'EL VASCO HABLA', paras: [
          'El Vasco habla más que en las cinco misiones anteriores juntas. Del chocolate, del frío, de una anécdota de la escuela de aviación que nadie le pidió.',
          'GITANO: (sorprendido) Vasco. ¿Vos estás bien?',
          'VASCO: (se queda pensando la respuesta demasiado tiempo) ...Sí. Vamos, que el chocolate se enfría.',
          'Nadie le da importancia.']
      },
      { level: 'PASTELITOS', obj: '25 de mayo de 1982 · HMS COVENTRY' },
    ],
    epiM6: [
      {
        img: 'M6_EPI', title: 'LA SALIDA DEL BLANCO', paras: [
          'El Coventry cae. En la salida, un Sea Harrier engancha al Vasco. Lo tenés al lado. Lo ves. No podés hacer nada.',
          'GITANO: ¡Vasco! ¡Eyectate! ¡SALTÁ, VASCO, SALTÁ!',
          'Un ruido corto, ni una palabra: el sonido de alguien que va a decir algo y no llega. Estática.',
          'PUMA: (después de mucho, la voz quebrada) Plata Fiel... a casa. Volvemos a casa.']
      },
      {
        img: 'M6_LOCKER1', title: 'EL LOCKER', paras: [
          'Esa noche el Turco junta las cosas del Vasco en una caja de cartón, solo, sin que nadie se lo pida. En la puerta del locker, la foto de siempre: la que vieron cien veces.',
          'GITANO: (con una ternura triste) La casada... Turco, dejámela ver una última vez.',
          'El Turco la despega con un cuidado de cirujano. Y al ir a envolverla en el pañuelo, la da vuelta. Seis misiones de chistes y nadie, nunca, había hecho ese gesto.']
      },
      {
        img: 'M6_LOCKER2', title: 'EL DORSO', paras: [
          'Rosa Elena Arrieta. 1926 – 1961. "Te amo, mamá. Perdoname. X"',
          'PUMA: (bajo, casi para sí) Sesenta y uno.',
          'ESTEBAN: El Vasco tenía quince años.',
          'GITANO: (la voz rota) Toda la guerra lo cargamos con la casada. Y estaba muerta. Y el tipo nunca dijo nada. Nos dejó reír. Nos regaló el chiste para que tuviéramos de qué reírnos.',
          'EL TURCO: (guardándola en el bolsillo del mameluco) Me la quedo yo hasta que vuelva a su casa. Señora: su hijo fue el mejor de todos nosotros.']
      },
      {
        img: 'M6_CARTA', style: 'tierra', title: 'CARTA DE MATEO', paras: [
          'Pá: perdí a alguien hoy. Ramírez, el jujeño de la radio. Dieciocho, como yo. Estábamos hablando de qué íbamos a comer primero al volver y en la mitad de la palabra "tamales" dejó de estar. Así de rápido, pá. Así de nada.',
          'El Colorado me dijo "llorá todo hoy, pibe, que mañana no va a haber tiempo". Lloré todo, viejo.',
          '¿Vos también perdés gente ahí arriba? ¿Cómo se hace? Contame cómo se hace, porque yo no sé. Mateo.']
      },
      {
        img: 'M6_PADRE', style: 'carta', title: 'LA CARTA DEL PADRE · I', paras: [
          'Hijo: me preguntaste cómo se hace cuando se te muere alguien al lado. Estuve seis horas pensando la respuesta y todavía no la tengo.',
          'Hoy perdí a un amigo. Se llamaba Iñaki y resulta que la foto que llevaba era de la madre.',
          'La verdad es que no se hace nada. No hay truco. Uno se sube al avión al otro día porque...',
          '(Tacha la última línea entera. Dobla la hoja en cuatro sin terminarla y se la guarda en el bolsillo del pecho. Apaga la luz.)']
      },
      {
        img: 'M6_HIST', title: 'HMS COVENTRY · 25 MAYO 1982', paras: [
          'A-4 Skyhawk de la Fuerza Aérea Argentina atacaron volando tan bajo que el radar no lograba separarlos de la costa.',
          'Tres bombas impactaron sobre la línea de flotación. Murieron 19 tripulantes.',
          'El destructor volcó y se hundió en menos de veinte minutos.']
      },
    ],
    storyM7: [
      {
        img: 'M7_1', title: 'EL DUELO NO ESPERA', paras: [
          'La escuadrilla está de duelo, pero la guerra no espera a que termines de llorar. El Atlantic Conveyor trae los helicópteros pesados que le cambian la logística a los británicos. Hundirlo es obligarlos a cruzar las islas a pie.',
          'PUMA: Por el Vasco. Sin gritos, sin euforia. Lo hacemos y volvemos. Todos. ¿Me oyeron? Todos.']
      },
      {
        img: 'M7_2', title: 'TREINTA SEGUNDOS', paras: [
          'ESTEBAN: Puma... la vuelta pasa cerca de los montes. Del monte de Mateo.',
          'PUMA: (lo mira largo; sabe exactamente lo que le está pidiendo) ...Tenés treinta segundos de desvío y ni uno más. Y si me preguntan, yo no vi nada.',
          'GITANO: Nadie vio nada. Andá a saludar al pibe, Tero.']
      },
      { level: 'EL BATIR DE LAS ALAS', obj: '25 de mayo de 1982 · ATLANTIC CONVEYOR' },
    ],
    epiM7: [
      {
        img: 'M7_SOBREVUELO', title: 'EL SOBREVUELO', paras: [
          'En el regreso, Esteban se descuelga de la formación. Baja. Baja más. El monte de Mateo aparece adelante: pozos, casquitos, barro.',
          'Cruza el monte a altura de árbol, tan bajo que los pibes sienten el trueno en el pecho, y bate las alas: una a la izquierda, una a la derecha. El saludo más viejo de la aviación. Te veo. Estoy acá.',
          'Decenas de casquitos mirando para arriba, brazos en alto, gorros revoleados. Y un pibe flaco, parado sobre el borde del pozo, agitando un cuaderno contra el cielo.',
          'PUMA: (radio, suave) Vamos, Tero. Vamos a casa.']
      },
      {
        img: 'M7_CARTA', style: 'tierra', title: 'LA CARTA DEL CIELO', paras: [
          '¡¡PÁ!! TE VI. Hoy pasó un Skyhawk tan bajo que la turba tembló, y batió las alas, UNA A CADA LADO, y yo GRITÉ, pá, grité tu nombre delante de todos y no me importó nada.',
          'Los pibes saltaban y me abrazaban a mí, "¡es el viejo del flaco!", y por un minuto entero acá abajo NADIE tuvo frío.',
          'Hoy dibujé la mejor página del cuaderno: el monte entero desde arriba, como lo habrás visto vos, y todos nosotros chiquitos saludando. Ésta te la doy en la mano cuando vuelvas.',
          'Volá bajo. TE VI. Mateo.']
      },
      {
        img: 'M7_HIST', title: 'ATLANTIC CONVEYOR · 25 MAYO 1982', paras: [
          'El carguero fue alcanzado por misiles Exocet lanzados desde Super Etendard.',
          'Murieron 12 hombres, entre ellos su capitán, Ian North, que murió ayudando a evacuar a su tripulación.',
          'Con él se perdieron los helicópteros pesados Chinook. Sin ese transporte, la infantería británica cruzó la isla a pie.']
      },
    ],
    storyM8: [
      {
        img: 'M8_1', title: 'LA MURALLA', paras: [
          'El corazón del desembarco británico: la misión más defendida de la guerra, una muralla de fuego continua. Puma no quiere llevar al Pichón, pero necesitan todos los aviones.',
          'PUMA: Pichón, vos pegado a mí. No te separás ni para respirar.',
          'PICHÓN: Capitán... ¿usted cree que sirvió de algo? Todo esto. ¿Vamos a ganar?']
      },
      {
        img: 'M8_2', title: 'POR EL PIBE', paras: [
          'PUMA: (honesto, porque el pibe merece la verdad) No sé, Pichón. Pero sirvió. Cada vez que entramos, allá abajo hay un pibe que respira un día más. Para eso sirve. No para la bandera del mástil: para el pibe. Siempre fue por el pibe.',
          'ESTEBAN: (pensando en un cuaderno agitándose contra el cielo) ...por el pibe.']
      },
      { level: 'EL PIBE', obj: 'Cruzar el fuego de San Carlos · Centro logístico' },
    ],
    epiM8: [
      {
        img: 'M8_EPI', title: 'LA BISAGRA', paras: [
          'A la salida, con el blanco ya atrás, un misil que venía para Esteban pierde su firma, gira... y engancha al Pichón, que venía justo detrás, cubriéndole la cola.',
          'PICHÓN: (sorprendido, casi un nene) ...ah. Me dieron. ¿Capitán? Me dieron. No quiero... todavía no quiero—',
          'Estática. El mar.',
          'GITANO: ¡Era un pibe, Puma! ¡Lo trajimos a la guerra y era un PIBE!',
          'ESTEBAN: Venía para mí. Ese fierro venía para mí y se lo comió él.']
      },
      {
        img: 'M8_LIBRETA', title: 'LA LIBRETA', paras: [
          'Esa noche el Turco junta las cosas del Pichón. Debajo del catre, una libreta de tapas de hule: hojas cuadriculadas llenas de flechitas, cortes de fuselaje, cálculos al margen, aviones imposibles.',
          'Página tras página de ideas que nadie va a escuchar en el "eso no se puede / a ver, mostrame". La guarda en el bolsillo del mameluco. El otro bolsillo.',
          'EL TURCO: (a la libreta, bajito) ...Vos y yo tenemos trabajo, pibe.']
      },
      {
        img: 'M8_CARTA', style: 'tierra', title: 'CARTA DE MATEO · CLARIBEL', paras: [
          'Pá: repartieron cartas de escuelas, "para un soldado argentino", de pibes que no nos conocen. A mí me tocó la de una nena de nueve años, Claribel, de Villa Mercedes, San Luis.',
          'Me dice: "Querido soldado: no te conozco pero te quiero. Mi seño dice que estás cuidando algo nuestro. Cuidate vos también. Cuando seas viejito contame cómo era el mar de ahí."',
          'Lloré como un tonto, pá. Una nena que no me conoce me pidió que llegue a viejo. Le voy a contestar que sí. Es la única orden que pienso cumplir a rajatabla.',
          'Tengo miedo, te lo digo por primera vez. Pero si pasa algo, quiero que sepas que no te guardo nada. Sé que moviste todo. Un padre no puede más que todo. Mateo.']
      },
      {
        img: 'M8_PADRE', style: 'carta', title: 'LA CARTA DEL PADRE · II', paras: [
          'Hijo: te escribo de nuevo porque la primera no me salió. Hoy se me murió otro. Tomás, veintidós años, le decíamos Pichón. Se comió un fierro que venía para mí.',
          'Decís que un padre no puede más que todo. Yo no hice todo, Mateo. Hice lo que me animé.',
          'Vos me pediste que te mienta, que te diga que desde arriba es lindo. Y yo agarré el papel para mentirte, te juro. Pero si te miento con esto, ¿para qué carajo sirve que sea tu padre.',
          '(Sin signo de pregunta. La frase se corta ahí. Dobla la hoja.)']
      },
    ],
    storyM9: [
      {
        img: 'M9_1', title: 'TRES DONDE HUBO CINCO', paras: [
          'PUMA: Pegados, muchachos. Por el Vasco. Por el Pichón. Hoy volvemos todos. TODOS.',
          'Silencio en la radio. Gitano tiene el mate en la mano y no lo ceba: se le enfría entero durante todo el briefing y nadie se lo dice.',
          'ESTEBAN: Puma. ¿Se te fue alguna vez esto de acá? (se toca el pecho)',
          'PUMA: (como quien informa el clima) No. Se te suma otro y otro y otro, y un día te das cuenta de que ya no te entra más, y seguís volando igual. Eso es todo el secreto, Tero. No hay más secreto que ese.']
      },
      { level: 'LO QUE NO SE DICE', obj: '8 de junio de 1982 · RFA SIR GALAHAD' },
    ],
    epiM9: [
      {
        img: 'M9_EPI', title: 'VUELVEN LOS TRES', paras: [
          'Cumplís. Volvés. Vuelven los tres. Una victoria limpia justo cuando ya no confiabas en ninguna.',
          'El Turco pinta tres estrellitas. Al terminar se queda quieto un segundo y se toca el bolsillo del mameluco — ese gesto que viene haciendo desde la noche del Vasco y que nadie le pregunta.']
      },
      {
        img: 'M9_CARTA', style: 'tierra', title: 'CARTA DE MATEO', paras: [
          'Viejo: nos mueven a los montes que rodean Puerto Argentino. Dicen que los ingleses vienen por tierra. El Colorado no se me despega: "vos y yo salimos juntos de acá, correntino de adopción".',
          'Anoche me contó todo el plan: llegamos, comemos un asado en tu casa, después nos tomamos el micro a Corrientes y me presenta a la hermana. Lo tiene pensado hasta el detalle del micro, pá.',
          'Qué manía la de este tipo de planear cosas lindas en el peor lugar del mundo.',
          'A mamá seguile diciendo que comemos bien. Yo sé que lo hacés. Gracias. Mateo.']
      },
      {
        img: 'M9_HIST', title: 'RFA SIR GALAHAD · 8 JUNIO 1982', paras: [
          'Skyhawks argentinos atacaron el buque logístico fondeado en Bahía Agradable, cargado de tropa.',
          'Murieron 48 personas entre tripulantes y soldados. Fue la mayor pérdida de vidas británicas en una sola acción durante el conflicto.',
          'El casco fue hundido mar afuera y declarado cementerio de guerra.']
      },
    ],
    storyM10: [
      {
        img: 'M10_1', title: 'SEGUNDA SALIDA', paras: [
          'Misma tarde. El segundo buque de Fitzroy. Briefing de treinta segundos: ya no hay nada que decir que no se haya dicho.',
          'PUMA: Otra vez. Ahora.',
          'Nada más. Se suben.']
      },
      { level: 'ÁNGEL DE CORRIENTES', obj: '8 de junio de 1982 · RFA SIR TRISTRAM' },
    ],
    epiM10: [
      {
        img: 'M10_TIERRA', title: 'EN EL MONTE, MIENTRAS VOLABAS', paras: [
          'El monte. Bombardeo naval. Mateo y Correa en el mismo pozo. Un silbido que crece.',
          'CORREA: ¡Abajo, correntino! ¡ABAJO!',
          'Correa empuja a Mateo al fondo del pozo y le pone el cuerpo encima. Blanco. Humo. Tierra que llueve. Mateo abajo, entero. Correa arriba, no.',
          'CORREA: (apenas, buscándole la mano) ...andá a Corrientes igual, pibe. Presentate solo. Decile a mi hermana que su hermano cuidó a un pibe hasta el final. Que no fue en vano. Que no fue...']
      },
      {
        img: 'M10_PISTA', title: 'SIN CARTA', paras: [
          'Esteban vuelve sin saber nada. En la pista pregunta si hay carta. No hay. Es la primera vez que no hay.',
          'Vos sí sabés por qué. Y no podés avisarle.']
      },
      {
        img: 'M10_CARTA', style: 'tierra', title: 'LA QUE CASI NO PUEDE ESCRIBIR', paras: [
          'Viejo: se me murió el Colorado. Me tapó con el cuerpo. Estoy vivo porque él ya no.',
          'Ahora entiendo algo horrible, pá. Acá siempre hubo dos clases de conscripto: los que tienen un ángel y los que no. Yo tuve el mejor. Se me murió el ángel, viejo.',
          'Un pibe de acá talló VOLVEREMOS en la culata del fusil. Yo lo único que quiero es que volvamos nosotros.',
          'Vení a buscarme. Ya sé que no se puede. Vení igual. Sos lo único que me queda. Mateo.']
      },
      {
        img: 'M10_PADRE', style: 'carta', title: 'LA CARTA DEL PADRE · III', paras: [
          'Mateo: se me murió el hombre que yo mandé para que no te murieras vos. Lo elegí yo. Lo puse yo ahí. Un padre mueve lo que puede y después tiene que vivir con lo que movió.',
          'Vos me pedís que vaya a buscarte y yo te tengo que decir que no se puede, y no te lo voy a decir, porque no pienso escribir esa frase.',
          'Así que voy a ir.',
          '(Es lo único que escribió sin tachar en toda la carta. Cuatro palabras. Dobla la hoja.)']
      },
      {
        img: 'M10_HIST', title: 'RFA SIR TRISTRAM · 8 JUNIO 1982', paras: [
          'El buque logístico fue alcanzado por bombas en Fitzroy, en el mismo ataque que castigó al Sir Galahad.',
          'Murieron 2 tripulantes. El buque quedó fuera de combate.',
          'Aquel 8 de junio fue uno de los días más duros del conflicto, para los dos lados.']
      },
    ],
    storyM11: [
      {
        img: 'M11_1', title: 'APOYO A LOS MONTES', paras: [
          'La superioridad tecnológica ya inclinó la guerra. De noche, las fragatas se acercan a la costa a martillar las posiciones argentinas antes de cada asalto. Por primera vez, los Fieles van a volar sobre las cabezas de los suyos.',
          'Y llega el dato que arma el final: el regimiento de Mateo quedó en primera línea, bajo ese bombardeo naval.']
      },
      {
        img: 'M11_2', title: 'PEDIME QUE LLEGUE', paras: [
          'ESTEBAN: Puma. Mi hijo está en ese monte, y le están tirando desde el mar con todo lo que tienen. Si nadie calla esos cañones esta noche, a la madrugada no hay monte.',
          'PUMA: Es un viaje de ida, Tero. Y la Chancha está en tierra, rota. Sin Chancha no hay combustible de vuelta. ¿Entendés lo que te digo? No hay vuelta.',
          'ESTEBAN: Entonces no me pidas que vuelva. Pedime que llegue.',
          'GITANO: (sin un solo chiste) No va solo. Ni en pedo va solo. Cuarenta días le cebé mate a este tipo.',
          'PUMA: (sonríe por primera vez en tres misiones) ...Plata Fiel completa, entonces. Una vez más. La última.']
      },
      { level: 'LA CENA', obj: '11 de junio de 1982 · HMS BROADSWORD' },
    ],
    epiM11: [
      {
        img: 'M11_ASADO1', title: 'EL ÚLTIMO ASADO', paras: [
          'Detrás del hangar, un medio tambor con brasas. El Turco consiguió carne, nadie pregunta cómo. Gitano canta bajito una zamba, desafinando con dignidad.',
          'Sobre la mesa, contra la damajuana, la foto de la vieja del Vasco. Al lado, la libreta del Pichón. Los que no están en la mesa, en la mesa.',
          'GITANO: Che, ¿saben que mañana debuta Argentina en el Mundial? Acá también juega Argentina mañana. Pero este partido no lo pasan por la tele.']
      },
      {
        img: 'M11_ASADO2', title: 'LA ÚNICA VEZ QUE EL GITANO HABLA EN SERIO', paras: [
          'GITANO: El "perdoname" del Vasco no me lo puedo sacar. Yo sé lo que es tener algo que pedirle perdón a la vieja de uno. Mi viejo pegaba. Y un día decidí que yo iba a ser exactamente lo contrario de eso. Así que no, muchachos: no soy gracioso. Soy lo contrario de mi viejo. Es distinto. Cuesta más.',
          'EL TURCO: (después de un rato largo) Te salió bien, cordobés.',
          'ESTEBAN: (mirando la foto) ¿Me la prestás mañana? Que la vieja vuele una vez con la escuadrilla del hijo.',
          'EL TURCO: (alzando el vaso de vino en tetra) Por los que no están en la mesa.',
          'TODOS: Por los que no están.']
      },
      {
        img: 'M11_CARTA', style: 'tierra', title: 'LA ÚLTIMA CARTA · SIN COPIAR', paras: [
          'Viejo: no sé si esta carta va a salir. Ya casi no sale nada de acá. La escribo igual, porque escribirte es la única costumbre buena que me queda.',
          'Quedamos los pibes solos, cuidándonos entre nosotros. Nos tapamos, nos repartimos, nos aguantamos. En el peor lugar del mundo todavía hay pibes tapando a otros pibes. Eso también es la Patria, pá. Eso, y no los discursos.',
          '¿Sabés qué me sostiene? La página del cuaderno del día que batiste las alas. Cuando pega el miedo la abro y me digo: mi viejo me vio. No estoy solo ni aunque esté solo.']
      },
      {
        img: 'M11_CARTA2', style: 'tierra', title: 'LA ÚLTIMA CARTA · II', paras: [
          'Si no nos vemos: gracias por el cielo. Por el sapito, por el Rastrojero, por enseñarme a mirar para arriba. Si escucho un motor bien bajo, bien rasante, voy a saber que sos vos, y voy a estar tranquilo.',
          'Cuidámela a mamá. Y perdón por las mentiras del guiso, pero decíselas igual.',
          'Ser valiente no es no tener miedo, pá. Es escribirte igual, con la mano temblando.',
          'Te quiero, viejo. Volá bajo. Mateo.']
      },
      {
        img: 'M11_PADRE', style: 'carta', title: 'LA CARTA DEL PADRE · IV', paras: [
          'Hijo: mañana salgo a buscarte. Te debo dos respuestas y te las pago las dos juntas antes de subirme, porque después no sé.',
          'Cómo se ve desde arriba: se ve chiquito todo. No es lindo, Mateo. Me pediste que te mintiera y no puedo. Lo único lindo que vi desde arriba en toda esta guerra fue a vos, con el cuaderno, saludando.',
          'Y cómo se hace cuando se te muere alguien al lado: no se hace. Se aguanta. Y se va a buscar al que queda.',
          'Perdoname por no haberte podido sacar de ahí. Lo intenté todo. Resulta que todo era poco.']
      },
    ],
    storyM12: [
      {
        img: 'M12_1', title: 'DENEGADA', paras: [
          'CÓNDOR: Plata Fiel, la misión está DENEGADA. No hay indicativo asignado. Sin reabastecedor no hay margen de combustible para el regreso. Repito: DENEGADA.',
          'Todas las misiones tuvieron su pájaro de código: Cauquén, Chimango, Hornero, Chajá. Esta noche el comando no asigna ninguno. Esta noche no los manda nadie: vuelan con el nombre propio.',
          'PUMA: (apaga la radio con dos dedos, tranquilo) Que me perdone el abuelo.']
      },
      {
        img: 'M12_2', title: 'EL PAGO DEL APODO', paras: [
          'PUMA: ¿Sabés por qué te pusieron Tero? El tero grita lejos del nido. Se hace el herido, arma escándalo, se ofrece al zorro para que el zorro lo corra a él. Da la vida distrayendo, y el nido queda a salvo.',
          'PUMA: Esta noche los teros somos nosotros: gritamos, brillamos, hacemos el escándalo. Vos pasás por abajo, calladito, y llegás al nido. ¿Estamos?',
          'GITANO: (la última sonrisa) Escuchame, Tero: llegá. Por el Vasco, por el Pichón, por todos los que no llegamos a nada: LLEGÁ.',
          'EL TURCO: (le mete el pincel de las estrellitas en el bolsillo del traje) Me lo devolvés mañana. ¿Me oíste? Me lo trae usted personalmente, Primer Teniente, o lo voy a buscar yo a nado.']
      },
      { level: 'EL TERO', obj: 'Madrugada del 12 de junio · HMS GLAMORGAN' },
    ],
    epiM12: [
      {
        img: 'M12_GITANO', title: 'PRIMER TERO', paras: [
          'Un enjambre de misiles se cierra sobre la formación. Gitano rompe hacia arriba, enciende todo lo que se puede encender, se vuelve el blanco más luminoso del cielo.',
          'GITANO: ¡Acá estoy, ingleses! ¡Miren qué lindo brillo cordobés! ¡Vengan todos que hay para todos! ¡TERO, ANDÁ! ¡Viva la Patria... la de los pibes, carajo, la de los pibes—!']
      },
      {
        img: 'M12_PUMA', title: 'SEGUNDO TERO', paras: [
          'Queda la última línea antiaérea, la que no se puede cruzar y disparar a la vez. Puma se adelanta, se mete de frente en el fuego, y apaga las baterías con el único fierro que le queda: su propio avión.',
          'PUMA: Plata Fiel... misión cumplida. Tero: era verdad lo que dijo el Pichón. No es la bandera. Nunca fue la bandera. Es el pibe. Andá a buscar a tu pibe.',
          'Quedás solo en el cielo negro. Delante, la costa. El Glamorgan escupiendo fuego. Y detrás del fuego, el monte.']
      },
      {
        img: 'M12_TARDE', title: 'LLEGAR TARDE', paras: [
          'Rompés la última defensa. Tenés el blanco adelante. Vas a llegar. Estás llegando. Llegás.',
          'Y entonces, antes de que sueltes, el monte recibe la salva completa. El lugar donde está Mateo estalla en una sola luz blanca. Y se apaga.',
          'ESTEBAN: (un susurro) ...llegué. Llegué, hijo. Estoy acá arriba. Mirame. Estoy volando bajo. Mirame como aquella vez. MIRAME, MATEO.',
          'Ninguna respuesta de tierra. Nunca más una respuesta de tierra.']
      },
      {
        img: 'M12_FINAL', title: 'EL COMBUSTIBLE JUSTO', paras: [
          'CÓNDOR: (casi con lástima) Tero... está en reserva. Si sale AHORA, llega. Repito: si quiere volver, es ahora.',
          'El avión enfila a casa, obediente. Y entonces —fuera de toda orden, porque hay cosas que un padre no delega— el motor se apaga.',
          'Tenía el combustible justo para volver. No tenía las ganas. Un padre no vuelve de algunos lugares.']
      },
      {
        img: 'EPI_MESA1', title: 'LOS DOS PLATOS', paras: [
          'La cocina del principio. Golpean la puerta: un uniformado, dos telegramas. Norma los deja sobre la mesa, uno al lado del otro, como dos cubiertos.',
          'Pone la pava. Sirve la mesa para dos. Se sienta. Espera. La pava chifla y esta vez tampoco nadie la saca.',
          'El 13 de junio, el país miró el debut de Argentina en el Mundial de España. El 14, la guerra terminó. Los televisores estaban prendidos en otra cosa.']
      },
      {
        img: 'EPI_MESA2', title: 'LAS DOS ENCOMIENDAS', paras: [
          'Meses después llegan dos encomiendas. En la del Ejército, un cuaderno Rivadavia hinchado de humedad: un arroyo, un Rastrojero, un padre y un nene tirando piedritas. El Colorado con capa. El monte visto desde arriba.',
          'En la de la Fuerza Aérea: un pincel finito manchado de blanco, la foto de una mujer joven que Norma no conoce —la da vuelta, porque una madre siempre da vuelta las fotos— y una hoja llena de tachones, sin firmar y sin sobre.',
          'Pone el cuaderno abierto de un lado de la mesa y la carta abierta del otro. Derechitos, uno frente al otro, como los dos platos.',
          'Nunca se leyeron. Vos los leíste a los dos.']
      },
      {
        img: 'M12_HIST', title: 'HMS GLAMORGAN · 12 JUNIO 1982', paras: [
          'En la madrugada del 12 de junio, mientras daba fuego naval sobre los montes, el Glamorgan fue alcanzado por un Exocet lanzado desde una rampa improvisada en tierra.',
          'Murieron 14 tripulantes. Fue el último buque británico alcanzado en la guerra.',
          'Al barco que castigaba el monte le pegaron desde tierra y desde el aire a la vez.',
          'El 14 de junio de 1982, tras 74 días, cesaron los combates.']
      },
    ],

    // ---------- RECUENTO DE FIN DE MISION ----------
    mom_turn: '! VIRAJE 180 !', mom_pass_n: 'INTENTO {n}',
    hud_mission: 'MISIÓN {n}/{m}', hud_home: 'A CASA', hud_escape: 'ESCAPE',
    // EL RADAR CON ALCANCE (PLAN_NAFTA_ALCANCE N2): la placa fuera de alcance y los dos cruces
    hud_oleada: 'AMENAZA', hud_oleadaMax: 'MAX', hud_oleadaSube: 'MÁS ENEMIGOS', hud_oleadaTope: 'AMENAZA MÁXIMA',
    hud_fuera_radar: 'FUERA DE RADAR', hud_zona_radar: 'ZONA RADAR', hud_detectando: 'DETECTANDO...',
    radarEntra: 'ZONA DE RADAR', radarSale: 'FUERA DE RADAR',
    res_title: 'MISIÓN CUMPLIDA', res_salvo: 'VOLVISTE A SALVO', res_fin: 'MISIÓN FINALIZADA', res_total: 'TOTAL', res_rank: 'CALIFICACIÓN:',
    res_flight: 'PUNTAJE DE VUELO', res_kills: 'BLANCOS', res_acc: 'PRECISIÓN', res_ras: 'RACHA RASANTE',
    rank_cadete: 'CADETE', rank_piloto: 'PILOTO', rank_as: 'AS', rank_halcon: 'HALCÓN DEL ATLÁNTICO',
    // ---------- BRIEFING CORTO ----------
    brief_title: 'ORDEN DE MISIÓN', brief_goal: 'OBJETIVO:', brief_go: 'CUALQUIER TECLA  para despegar',

    // ---------- BRIEFINGS (tarjeta corta de cada mision — la usa el CICLO DE MUERTE) ----------
    briefM1: 'Vuelo de adaptación sobre mar abierto. Pegado al agua el radar de ellos no te ve: volvés con sal en las alas.',
    briefM2: 'Primera salida real contra la flota. Ellos tienen la máquina; nosotros, las manos. Rasante o nada.',
    briefM3: 'Patrulla de reconocimiento costero. Sin presión y sin buque: la salida sirve para probar en el aire lo que el Pichon le tocó al avión.',
    briefM4: 'La Task Force navega al este de las islas. Un destructor Tipo 42 cubre la pantalla de radar de la flota. Volá bajo: su radar no distingue un blanco pegado al agua.',
    briefM5: 'Los británicos desembarcaron en San Carlos. Las fragatas cubren la cabecera de playa desde el estrecho. El pasillo es angosto y está erizado de antiaérea.',
    briefM6: 'Segunda jornada sobre San Carlos. El estrecho ya se ganó el apodo de Callejón de las Bombas. La fragata escolta el fondeadero.',
    briefM7: 'Un Tipo 42 se ofrece de señuelo al noroeste del estrecho para atraer aviones lejos del desembarco. Mordió el anzuelo al revés: hoy el señuelo sos vos.',
    briefM8: 'Un carguero portacontenedores trae helicópteros pesados para el avance británico. Sin esos helicópteros, la infantería camina.',
    briefM9: 'El corazón del desembarco británico: la zona más defendida de la guerra. Cruzar la muralla de fuego y volver para contarlo.',
    briefM10: 'Reconocimiento armado sobre las islas con el frente cerrado. No hay buque ni blancos: el enemigo es el clima, la niebla y el combustible. La Chancha no baja más al sur.',
    briefM11: 'Buque logístico fondeado en Bahía Agradable, cargado de tropa esperando desembarcar. Está al descubierto y sin cobertura aérea.',
    briefM12: 'Misma tarde, segunda salida sobre Fitzroy. El segundo buque de desembarco espera su turno.',
    briefM13: 'De noche las fragatas martillan los montes alrededor de Puerto Argentino. Hay que callar a la escolta que da fuego naval.',
    briefM14: 'Misión denegada por el comando. Sin indicativo, sin reabastecedor, sin margen. El buque bombardea el monte. Se vuela igual.',
    // (los EPILOGOS historicos viven ahora ADENTRO de cada epiM* — la placa es la ultima
    // pantalla de la secuencia. Cifras reales; dudas en docs/PREGUNTAS_HISTORICAS.md)

    homage: 'En homenaje a los veteranos y caídos de Malvinas',
    dead: 'DERRIBADO', dead_pulso: 'HAS PERDIDO', scoreLabel: 'PUNTAJE  {n}',
    newRecord: 'NUEVO RÉCORD', bestDead: 'MEJOR  {n}',
    retryPrompt: 'Apretá cualquier cosa para reintentarlo',
    retryAsk: '¿Reintentar?', retrySi: 'Sí', retryNo: 'No',
    notaHist: 'NOTA HISTÓRICA',
    // PICHÓN y EL TURCO en PERDISTE (24/12, data/consejos.js). Las del Turco: falta que las revise alguien de Tucumán
    cons_ras: 'Cuanto más bajo volás, más puntos sumás. ¡A menos de 5 metros, cada segundo vale diez veces más que arriba de los 16!',
    cons_poderesPatria: 'La Chancha, la concentración y las chafitas cuestan puntos. ¡Si no te alcanzan, no salen!',
    cons_poderesCiclo: 'En el CICLO, la concentración y las chafitas cuestan puntos. ¡Si no te alcanzan, no salen!',
    cons_pasada: 'Los puntos del ataque se cobran recién cuando pasás el buque con vida. ¡Si caés antes, los perdés!',
    cons_harrier: 'Con un Harrier en la cola, hacé una pirueta que te frene, como la cobra o el derrape. ¡Se pasa de largo!',
    cons_eyeccion: 'Si ya no lo salvás, eyectate: te da puntos. ¡Si chocaste y todavía se arrastra, también!',
    cons_turbo: 'Si te viene un misil, prendé la poscombustión de golpe. ¡Muchas veces te pierde!',
    cons_base: 'Si te sale una falla, mandá el avión a la base y vuelve arreglao, vago. Eso sí: el último no se puede ir.',
    cons_alarma: 'Si te suena la alarma, metete abajo de la raya del radar y quedate ahí. Cuanto más ligero vas, más pronto se apaga, changuito.',
    cons_chancha: 'Pa\' que venga la Chancha, mirá el velocímetro, vago: tenés que bajar de 460. Más ligero que eso, no te alcanza.',
    hist_volvian: 'Era muy común que al despegar detectaran fallas y tuvieran que volver. Quizás problemas con la recarga de combustible o alguna otra falla general los hacía volver al continente. A veces, hasta reduciendo la escuadrilla a la mitad.',
    libroVolver: 'Apretá cualquier cosa para volver al libro',
    retryPulso: 'PRESIONÁ CUALQUIER TECLA PARA REINICIAR',
    menuPrompt: '[ESC] Volver al menú',
    anyKeyMenu: 'CUALQUIER TECLA  para el menú',
    // CIERRE de la campaña. Va SIN TILDES como el resto del texto de canvas (ver `facts`): las
    // fuentes de marca no tienen garantizados los glifos acentuados y "CAMPANA COMPLETADA" ya
    // esquiva la Ñ por lo mismo. En ingles la frase queda en español con la traduccion debajo:
    // es una cita de una persona real, no una linea de interfaz.
    // (29/11, textos que estaban escritos a mano en el codigo)
    kitSuperv: 'KIT DE SUPERVIVENCIA', kitSupervSub: 'Lo rescataron: vuelve a la escuadrilla',
    camArriba: 'DESDE ARRIBA', camAtras: 'DE ATRÁS',
    bancoNoLleva: 'Tu avión no puede llevarla',
    rotHs: ' HS', islasAtras: 'ATRÁS ', hudVel: 'VEL ',
    fallaNo: 'NO', fallaFunciona: 'FUNCIONA',
    fenixSub: 'La oleada se fue detrás del Learjet',
    glO: 'o', glOacc: 'ó', glY: 'y',
    pista_bam: 'BASE AÉREA MILITAR MALVINAS', pista_worn: 'GASTADA', pista_dirt: 'TIERRA', pista_field: 'PASTO', pista_apron: 'ASFALTO',
    htmlPlayer: 'Reproductor de música', htmlPlayerTit: 'Cambiar pista: ◄ ► · teclas 1 (atrás) / 2 (adelante) · joystick L3 / R3',
    htmlPrev: 'Pista anterior', htmlNext: 'Pista siguiente', htmlSnd: 'Silenciar o activar sonido', htmlSndTit: 'Sonido',
    quoteIorio: '"Allá hay gente tan buena como acá... lo que pasa es que no nos dejan conocernos."',
    quoteIorioBy: '— RICARDO IORIO',
    facts: [
      "Los A-4 Skyhawk atacaban a menos de 15 metros sobre el mar para evadir los radares de la flota.",
      "El estrecho de San Carlos fue apodado 'Bomb Alley' — el callejón de las bombas — por los propios británicos.",
      "Varias bombas argentinas impactaron sin estallar: lanzadas tan bajo, la espoleta no llegaba a armarse.",
      "Los KC-130 Hercules reabastecían en vuelo a los cazas: sin ellos, muchos no volvían al continente.",
      "El 1 de mayo de 1982 la aviación argentina enfrentó a la flota británica en su bautismo de fuego.",
      "Cada misión se volaba al límite del combustible: minutos sobre el objetivo, a 700 km de las bases."
    ],
  },
  en: {
    langName: 'English',
    pageHeader: '■ <b>RASANTE</b> · frontal view · South Atlantic, 1982',
    pageFooter: 'Left hand: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> fly (W climb · A D dodge · S dive) &nbsp;·&nbsp; <kbd>Q</kbd><kbd>E</kbd>: roll &nbsp;·&nbsp; <kbd>R</kbd><kbd>F</kbd>: throttle &nbsp;·&nbsp; left <kbd>SHIFT</kbd>: afterburner &nbsp;·&nbsp; <kbd>SPACE</kbd>: cannon (while aiming, releases the secondary weapon) &nbsp;·&nbsp; <kbd>Z</kbd>: brake · <kbd>X</kbd>: focus · <kbd>C</kbd>: chaff · <kbd>G</kbd>: radar · <kbd>V</kbd>: hit rasante &nbsp;·&nbsp; <kbd>1</kbd><kbd>2</kbd>: tanks or bomb · <kbd>3</kbd>: the tanker<br>Right hand: <kbd>←</kbd><kbd>→</kbd> roll · <kbd>↑</kbd> look up · hold <kbd>↓</kbd>: aim the secondary weapon &nbsp;·&nbsp; numpad <kbd>8</kbd> change secondary · <kbd>6</kbd> tanker · <kbd>2</kbd> swap pilot · <kbd>4</kbd> brake &nbsp;·&nbsp; hold hold <kbd>←</kbd>+<kbd>→</kbd> (or <kbd>Q</kbd>+<kbd>E</kbd>): eject <br><kbd>ESC</kbd>: pause · <kbd>N</kbd>: music · With your hand on the <kbd>MOUSE</kbd> (turns on by moving it; the arrows go back to keyboard): move = sight · left click cannon · hold right click to aim, then left click releases · wheel throttle, and its click picks the weapon<br>Gamepad (PlayStation or Xbox): left stick flies · right stick rolls and looks · L2/LT held: aim the secondary weapon · R2/RT cannon (with L2/LT, releases it) · L1/LB afterburner · R1/RB focus · d-pad ▲ ▼ throttle · d-pad ►: pick the weapon (held + right stick) · □/X brake · ◯/B chaff · ✕/A hit rasante · △/Y radar, if any · SELECT the tanker · d-pad ◄ arms the ejection (5 s) and ▲ ejects (on the islands) · d-pad ◄ in SURVIVAL and DEATH CYCLE: faulty aircraft go for repairs · START pause<br>Touch: drag on the left to fly · top-right: fire · bottom-right: afterburner<br>The afterburner burns fuel.',
    aria: 'Rasante game: arrows to maneuver, X to fire, Shift for afterburner',
    death_land: 'You hit the ground', death_sea: 'You hit the sea',
    death_pared: 'You flew into the hillside',
    death_barrera: 'The alley was blocked',
    death_pintado: 'They saw you climb',
    land_call: 'SHORT FINAL', land_gear_down: 'GEAR DOWN', land_gear_up: 'GEAR UP',
    land_perfecto: 'TEXTBOOK LANDING', land_ok: 'HOME', land_mal: 'YOU MADE IT BACK',
    res_land: 'LANDING',
    land_hud_spd: 'SPD', land_hud_vy: 'V/S', land_hud_gear: 'GEAR',
    land_hud_si: 'DOWN', land_hud_no: 'UP',
    land_gear_hint: '[T] LOWER GEAR',
    fase_salida: 'PUMA: Plata flight, on route. Nothing but sea ahead.',
    fase_filo: 'PUMA: Radar ahead. Stay on the deck.',
    fase_crucero: 'PUMA: High and out of radar. She burns less up here: mind the fuel.',
    fase_libre: 'PUMA: We are clear. Climb and breathe.',
    fase_descenso: 'PUMA: Going down. Nobody talks from here.',
    corte_trepada: 'CLIMBING TO CRUISE\n30,000 FEET, OUT OF RADAR',
    corte_bajada: '120 MILES FROM THE TARGET\nDOWN TO THE WAVES',
    radar_on: 'RADAR ON', radar_on_sub: 'THEY CAN HEAR YOU', radar_eco: 'TARGET ON SCOPE!', radar_eco_aereo: 'HARRIER ON SCOPE!',
    radar_sin: 'RADAR DRAINED', radar_falla: 'RADAR FAILURE', radar_falla_sub: 'WAIT FOR IT TO RECHARGE', radar_bajo: 'BELOW THE HORIZON', radar_bajo_sub: 'CLIMB TO SEE IT',
    fichaAvion: 'Aircraft file',
    difAtras: 'Back to aircraft',
    bios_rom: 'BIOS ROM  {v}', bios_maq: 'SYSTEM CONFIGURED BY PICHON', bios_cpu: 'CPU  Z80A  4.00 MHZ',
    bios_mem: 'MEMORY', bios_video: 'VIDEO  CRT 15 KHZ  320X180', bios_sonido: 'SOUND  YM2203  {n} SOUNDS LOADED',
    bios_modelos: 'MODELS  {n} AIRCRAFT', bios_monedero: 'COIN SLOT  1 COIN = 1 CREDIT', bios_config: 'CONFIG.  1 PLAYER', bios_mandos: 'GAMEPAD SUPPORT',
    // (13/12, texto del autor via DEMO) LA BIENVENIDA del autor: render/arranque.js pedirBienvenida
    bienv_hola: 'Thanks for trying RASANTE!', bienv_cuerpo: 'Hi! I\'m Mati, the one behind the game.\nRasante is still in development, so you\'ll probably run into rough edges or unfinished things.\nDon\'t hesitate to leave me your feedback, it helps me a lot to make it better.\nYou can do it on the Steam forums or on social media {ig} {tt} {dc} @malvinas.rasante', bienv_pie: 'PRESS ANY KEY TO CONTINUE', bienv_piePad: 'PRESS ANY BUTTON TO CONTINUE',
    bios_ns: 'S/N  MATYMUN-0016', bios_ig: 'IG: MALVINAS.RASANTE', bios_carga: 'LOADING RASANTE', bios_ficha: 'INSERT COIN', bios_jugador: 'PLAYER', nombre_pide: 'ENTER YOUR NICKNAME', nombre_pie: 'PRESS ENTER TO CONFIRM', nombre_pie_pad: 'Ⓐ TYPE   Ⓑ DELETE   START CONFIRM', nombre_pie_cambia: 'ENTER CONFIRM   ·   ESC BACK, NO CHANGES', nombre_pie_pad_vuelve: 'Ⓐ TYPE   Ⓑ BACK, NO CHANGES   START CONFIRM', nombre_volver: 'BACK',
    optApodo: 'Nickname', optdApodo: 'The name shown for you in the rankings. Scores already uploaded keep the old nickname until you beat them.',
    nombre_borrar: 'DELETE', nombre_ok: 'DONE',
    bios_tecla: 'PRESS ANY KEY', bios_continuar: 'TO CONTINUE', bios_credito: 'CREDIT 1',
    carga_prog: 'Program: {n}', tarj_capitulo: 'CHAPTER {n}', tarj_linea: 'ONLINE', rot_lqp: 'WHAT HAPPENED',
    vic_titulo: 'CAMPAIGN COMPLETE', vic_puntaje: 'SCORE  {n}',
    difTitulo: 'Difficulty', difAviones: 'Flight of {n} planes', difAvion: '1 plane only, one chance', sinPuntos: 'NOT ENOUGH POINTS',
    sinPuntos_sub: 'COSTS {n}', cicloBlanco: 'NEW TARGET', cicloChill: 'RADAR-FREE ZONE', cicloRadar: 'RADAR ZONE', cicloRadarSub: 'TARGET AHEAD', ciclo_objetivo: 'TARGET', hud_pts: 'PTS', hud_racha: 'STREAK', hud_aros: 'RINGS {n}', hud_vientosKm: '{n} km', vientosFin1: '{t} IN THE AIR · {km} km · LOW {r}', vientosFin2: '{g} NEAR MISSES · {p} STUNTS · {f} WILDLIFE CLOSE', vientosFinAros: '{n} RINGS · +{p}', vientosFinDorados: '{d} GOLD · BEST x{m}',
    destrezaPasa: 'Fly-through', destrezaPasaDesc: 'Fly through the rings. Score points.',
    destrezaTiro: 'Shooting', destrezaTiroDesc: 'Destroy the rings. Score points.',
    destrezaAmbas: 'Mixed', destrezaAmbasDesc: 'Tell the ring types apart before you decide.',
    destrezaLeyPasa: 'Fly through', destrezaLeyTiro: 'Shoot it', destrezaLeyAmbos: 'Either way', destrezaLeyTit: 'Each ring, as its color says',
    vfPuntaje: 'SCORE', vfGrpVuelo: 'FLIGHT', vfGrpManiobras: 'MANEUVERS', vfGrpAros: 'RINGS', vfAire: 'AIRBORNE', vfKm: 'KILOMETERS', vfRasante: 'LOW FLIGHT', vfRoces: 'NEAR MISSES', vfPiruetas: 'STUNTS', vfFauna: 'WILDLIFE CLOSE', vfAros: 'CLEARED', vfDorados: 'GOLD', vfMejor: 'BEST MULT.',
    fase_rasante: 'CONDOR: Plata flight, I have you. Do not answer.',
    fase_filo2: 'CONDOR: Another picket ahead. Down, and hold your breath.',
    fase_blanco: 'CONDOR: There it is. It is yours.',
    fase_trafico: 'CONDOR: Plata flight, triple-a ahead. Watch it.',
    fase_cazas: 'CONDOR: Fighters inbound from the north. Watch it.',
    fase_casa: 'PUMA: Coast in sight. Bring it home in one piece.',
    fase_chancha_ida: 'CHANCHA: Orbiting up here. If you are taking fuel, now.',
    fase_chancha_vuelta: 'CHANCHA: Holding up high for you. If you are short, climb.',
    est_sube1: 'CONDOR: They have you. They know you are here.',
    est_sube2: 'CONDOR: They are tracking you. Do not climb.',
    est_sube3: 'CONDOR: They sent fighters after you. Watch it.',
    est_sube4: 'CONDOR: Too many. Get down and stay down.',
    est_baja: 'CONDOR: Looks like we lost them.',
    est_limpio: 'CONDOR: They lost sight of you. Keep it that way.',
    fase_vuelta: 'PUMA: Stay on the water all the way home. They can still find us.',
    vir_perdimos: 'PUMA: We lost them. Nobody behind.', vir_casa: 'PUMA: Let\'s start the way home.',
    death_mast: 'You hit a frigate', death_tree: 'You hit a tree', death_helo: 'Collided with a helicopter',
    death_jet: 'Hit an enemy plane', death_balloon: 'Barrage balloon', death_radiosonda: 'Weather balloon', radioCortada: 'RADIOSONDE CUT', death_ballena: 'Hit a whale', death_orca: 'Hit an orca',
    death_missile: 'A missile hit you',
    death_aagun: 'You hit the AA gun', death_bldg: 'You crashed into a British outpost', death_ship: 'You crashed into a ship\'s hull',
    death_lcu: 'You hit a landing craft', death_gunfire: 'Ground fire hit you',
    tentDown: 'CAMP FLATTENED',
    death_bomb: 'A Sea Slug got you', death_radar: 'You hit a mobile radar',
    death_tower: 'You hit a comms tower', death_wire: 'You snagged the power lines',
    death_flag: 'You hit a flagpole', death_depot: 'You crashed into a depot',
    death_cliff: 'You flew into a cliff',
    hitBirds: 'LIGHT DAMAGE', hitBlast: 'LIGHT DAMAGE', hitSmall: '! HIT !',
    death_aa: 'The barge defenses shot you down',
    death_fuel: 'You ran out of fuel over the target',
    death_seco: 'You ran out of fuel',
    death_exocet: 'The Exocet was shot down',
    esc_amenaza: 'SOMETHING IS CROSSING THE EXOCET!',
    esc_aviso1: 'Something up ahead! Open fire!', esc_aviso2: 'Heads up, something coming head-on! Fire!',
    esc_aviso3: "We've got something ahead! Shoot it!", esc_aviso4: "Watch out, something's crossing the missile! Fire!",
    esc_aviso5: 'Right there, up ahead! Go, shoot!',
    esc_rol: 'Clear the Exocet\'s path! Shoot down anything that crosses it.',
    esc_rol_t: 'CLEAR THE PATH FOR THE EXOCET', esc_rol_s: 'SHOOT DOWN ANYTHING THAT CROSSES IT',
    esc_libre: 'CLEAR', esc_amz: 'THREAT', esc_cebo: 'IT\'S ON YOU!',
    esc_fuego: 'THE CARRIER IS FIRING AT US!', esc_cae: 'ONE OF US IS HIT!', esc_listo: 'It hit! Now the bombs!',
    esc_buque: 'THE CARRIER!', esc_buque_sub: 'CLIMB OVER IT OR BREAK TO THE EDGE',
    death_buque: 'You hit the carrier',
    death_eyecto_rescate: 'You ran out of fuel. You ejected near the coast and they pulled you out of the water',
    death_eyecto_tierra: 'You ran out of fuel. You ejected over the islands and landed among your own',
    death_eyecto_islas_tierra: 'You ejected over the islands and landed among your own. The plane is lost',
    death_eyecto_islas_mar: 'You ejected over the sea. In the South Atlantic, a few degrees above zero, no one lasts',
    death_eyecto_salvo_tierra: 'You ejected over land and they came to get you. The plane is lost',
    death_eyecto_salvo_mar: 'You ejected over the sea and they pulled you out in time. The plane is lost',
    death_eyecto_salvo_seco_tierra: 'You ran out of fuel. You ejected over land and they came to get you',
    death_eyecto_salvo_seco_mar: 'You ran out of fuel. You ejected over the sea and they pulled you out in time',
    death_eyecto_mar: 'You ran out of fuel. You ejected over open sea and the South Atlantic does not forgive',
    seco_radio: '{c}: I\'m running out of fuel. I\'m on reserve, heading back.',
    sq_dmg_sub: 'DAMAGED, back to base',
    sq_seco: '{c} ON RESERVE — RETURNING TO BASE',
    sq_seco_cae: '{c} OUT OF FUEL',
    tanques_fuera: 'TANKS AWAY', tanque_fuera: 'CENTER TANK AWAY', tanques_nada: 'NO TANKS LEFT',
    tanque_senuelo: 'DECOY!',
    chapitas_fuera: 'CHAFF', chapitas_nada: 'NO CHAFF LEFT',
    chapitas_toman: '{n} MISSILE(S) INTO THE CLOUD', chapitas_baja: 'DOWN, NOW! — GET UNDER THE RADAR',
    chapitas_quedan: '{n} LEFT', chapitas_senuelo: 'CHAFF!',
    chapitas_sigilo: 'THEY LOST YOU', chapitas_sigilo2: 'ON THEIR SCOPE YOU BLEW UP — STEALTH',
    tanques_nafta: 'THEY HAD FUEL: {l} LITERS INTO THE SEA',
    tanques_vel: '+{v}% SPEED',
    tq_tocado: 'HIT',
    death_pasada: 'The flight was spent and the ship sailed on',
    death_caza: 'A Sea Harrier got on your tail',
    death_sidewinder: 'A Sidewinder got you',
    death_aden: 'The Harrier\'s burst got you',
    radarMalv_harrier: 'A pair of Harriers coming in. Heads up.',
    aim9_tira: 'Sidewinder on your six, {c}!',
    aim9_compa_1: 'Sidewinder on your six, {c}!',
    aim9_compa_2: '{c}, missile behind you! Break!',
    aim9_compa_3: 'Heads up, {c}, Sidewinder on your tail!',
    aim9_compa_4: 'Missile at your six, {c}! Break now!',
    aim9_turco_1: 'Hey, {c}! Missile stuck on your tail, break!',
    aim9_turco_2: 'Missile on your tail, pal! Break, break!',
    aim9_perdido: 'It overshot! You lost it.',
    aim9_sacudido: 'You shook it! It lost lock.',
    aim9_chocaron: 'They hit each other! Keep going!',
    aim9_choque_pop: '{n} SIDEWINDERS',
    caza_warn: 'Break, {c}! On your six!',
    caza_out: 'The Brit ran out of fuel.',
    caza_break: 'Break, {c}, break!',
    caza_hit: 'You hit him! He is trailing smoke.',
    caza_kill: 'You got him!',
    purs_lejos: 'Close it up, {c}!',
    purs_cerca: 'You are all over me.',
    purs_perdido: 'You lost the leader',
    purs_choque: 'You rammed your own leader',
    purs_banda: 'FORMATION',
    modePersec: 'Pursuit',
    modeIslas: 'Islands flyover',
    modeIslasDesc: 'Fly freely over the islands. 24 May 1982.',
    modeVientos: 'Atlantic Winds',
    modeVientosDesc: 'Enjoy low-level flight',
    vientosPaz: 'Peace', vientosPazDesc: 'Fly and enjoy',
    vientosDestreza: 'Skill', vientosDestrezaDesc: 'Score points with rings.',
    // TIME TRIAL (21/12)
    modeCR: 'Time trial', modeCRDesc: 'Bet your points: rings against the clock.',
    crTitTiempo: 'Time trial · Time', crTitAros: 'Time trial · Rings',
    cr_60: '1 minute', cr_120: '2 minutes', cr_180: '3 minutes', crSegDesc: 'Up to {n} rings.',
    crn_facil: 'Easy', crn_media: 'Medium', crn_dificil: 'Hard', crn_extrema: 'Extreme', crAros: '{n} rings',
    crnDesc: 'Pays {x}: make it and you win {g}.', crSinPuntos: 'You don\'t have enough points to bet yet.',
    crOtra: 'Bet again', crOtraDesc: 'Pick another bet.',
    crHojaApuesta: 'The bet', crRotCuenta: 'Your points', crRotPones: 'Stake', crRotTiempo: 'Time', crRotAros: 'Rings',
    crRotPaga: 'Pays', crRotSiLlegas: 'If you make it', crRotSiNo: 'If not', crRotPusiste: 'Stake',
    crReglas: 'Fly through or shoot down the rings: each one counts as one. Crashing or quitting loses the bet.',
    crFalta: 'You need {n} more points to bet. Earn them in Survival, Death Cycle and the Flight log.',
    crArriesga: 'Each bet risks {n}.',
    crMejores: 'Your best bets', crSinMejores: 'You haven\'t won one yet.',
    crFin_ganada: 'You won the bet', crFin_tiempo: 'Time\'s up', crFin_derribo: 'You were shot down', crFin_abandono: 'You quit',
    crPuntos: 'Points', crEntro: 'It made your best bets: place {n}.',
    modePersecDesc: 'Fly as wingman. Hold the distance: the leader knows the way through.',
    purs_releva: '{a} is low on fuel. Stick with {b}.',
    purs_aprieta: 'Tighten it up, {c}. This is getting ugly.',
    purs_tiron: 'Going burner. Stay with me!',
    purs_pegado: 'That is how you fly wing.',
    purs_caido: 'The leader went down',
    freeControl: 'FREE CONTROL!', rasante: 'LOW PASS!', afterburner: 'AFTERBURNER!',
    aimFixed: 'AIM LOCKED', aimFree: 'AIM FREE',
    thrDown: 'PITCH: ↓ CLIMB', thrUp: 'PITCH: ↑ CLIMB',
    golpe_fusil: 'SMALL ARMS', golpe_generico: 'HIT', golpe_onda: 'BLAST WAVE', golpe_birds: 'BIRDS', golpe_bird: 'BIRDS', golpe_ola: 'WAVE',
    golpe_sea: 'WATER', golpe_land: 'TERRAIN', golpe_missile: 'MISSILE', golpe_sidewinder: 'SIDEWINDER', golpe_bomb: 'BOMB',
    golpe_gunfire: 'FLAK', golpe_aa: 'ANTI-AIRCRAFT', golpe_caza: 'SEA HARRIER', golpe_aden: 'ADEN CANNON',
    golpe_mast: 'MAST', golpe_palos: 'MASTS', golpe_popa: 'SHIP', golpe_balloon: 'BALLOON', golpe_ballena: 'WHALE', golpe_delfin: 'DOLPHIN', golpe_tonina: 'COMMERSON\'S DOLPHIN', golpe_albatros: 'ALBATROSS', golpe_jet: 'AIRCRAFT',
    golpe_helo: 'HELICOPTER', golpe_seadart: 'SEA DART', golpe_seawolf: 'SEA WOLF', golpe_seacat: 'SEA CAT', golpe_estallido: 'EXPLOSION', golpe_lcu: 'LANDING CRAFT', golpe_tower: 'TOWER', golpe_buque: 'SHIP', golpe_tree: 'TREE', golpe_wire: 'WIRES', golpe_cliff: 'CLIFF', golpe_pared: 'SLOPE',
    scrape: 'DANGER!', scrapeSub: 'TOO LOW', altBaja: 'LOW ALTITUDE',
    pickFuel: '+FUEL', dodgeMissile: 'DODGED',
    takeoffTitle: 'TAKEOFF · PUERTO ARGENTINO · MALVINAS MILITARY AIR BASE', takeoffWord: 'TAKEOFF', rotFecha: 'DATE ', rotHora: 'TIME ', rotLugar: 'PLACE',
    takeoffHeading: 'heading for San Carlos Strait',
    takeoffControl: 'YOU TAKE CONTROL OF THE PLANE IN', takeoffAuto: 'AUTOPILOT', takeoffSuelto: 'HEADING FOR MALVINAS',
    hud_home: 'HOME', hud_escape: 'ESCAPE',
    hud_oleada: 'THREAT', hud_oleadaMax: 'MAX', hud_oleadaSube: 'MORE ENEMIES', hud_oleadaTope: 'MAXIMUM THREAT',
    hud_fuera_radar: 'OUT OF RADAR', hud_zona_radar: 'RADAR ZONE', hud_detectando: 'DETECTING...',
    radarEntra: 'RADAR ZONE', radarSale: 'OUT OF RADAR',
    hud_best: 'BEST {n}', kmh: ' KM/H', turboTag: ' AFTERBURNER', alt: ' M',
    windWarn: '~ HEADWIND ~', radar: '! RADAR !', vaFuerte: 'STRONG WIND', vaCorr: 'DOWNDRAFT', vaFrente: 'HEADWIND', vaRayo: 'LIGHTNING', vaRayoAlti: 'LIGHTNING · ALTIMETER',
    fogIn: 'FOG BANK',
    fogHud: 'FOG',
    radarLock: '! RADAR HAS YOU !', radarLock2: 'THE SHIP IS FIRING AT YOU', radarLockIslas: 'THEY ARE FIRING AT YOU', pauseMapa: 'Map', mapaAqui: 'YOU ARE HERE', mapaAlt: 'ALTITUDE {a} m · GROUND {s} m', mapaRumbo: 'HEADING {r}°', mapaCerca: 'NEAR: {n} ({d} km)', mapaObjetivo: 'TARGET', mapaCursor: 'CURSOR', mapaTeclas1: 'ARROWS · STICK · MOUSE  CURSOR', mapaTeclas2: 'ENTER · ✕ · CLICK  MARK TARGET', mapaTeclas3: 'Q E · L1 R1  JUMP TO A POINT', mapaTeclas4: 'I · △ · RIGHT CLICK · WHEEL  GO THERE', mapaTeclas5: 'DEL · ▢  CLEAR · ESC  BACK', mapaTeclasIr: 'CLICK · ENTER · ✕  GO THERE', mapaTeclasVolver: 'ESC · ◯  BACK', mapaGuiaAca: 'MARK HERE', mapaGuia: 'MOVE THE CURSOR TO THE BASE (Q E · L1 R1 JUMP) AND MARK IT: ENTER · ✕ · CLICK', mapaBuque: 'UNIDENTIFIED SHIP', mapaPunto: 'POINT', mapaMarca: 'YOUR TARGET', mapaMarcaPunto: 'MARKED POINT', islasMarcado: 'TARGET MARKED', islasBombaFuera: 'BOMB AWAY', islasMarcaBorrada: 'TARGET CLEARED', islasCargando: 'LOADING THE ISLANDS', islasSinNafta: 'OUT OF FUEL', man_vuelta_arriba: 'IMMELMANN', man_vuelta_abajo: 'SPLIT-S', man_vertical_arriba: 'VERTICAL CLIMB', man_vertical_abajo: 'VERTICAL DIVE', busq_zona: 'SEARCH AREA', busq_informa_sub: 'KEEP THE RADAR ON INSIDE THE DOME', busq_informa: 'REPORTING POSITION {p}%', busq_volve_humo_sub: 'THE COMPASS SHOWS WHERE', busq_volve_humo: 'BACK TO THE DOME', busq_subi_sub: 'WITHOUT LEAVING THE BLUE DOME', busq_subi: 'CLIMB ABOVE THE CLOUDS (260 m)', busq_seguir_sub: 'SOME OF THEM HAVE RAFTS NEXT TO THEM', busq_seguir: 'FOLLOW THE FLARES, RADAR ON NEAR EACH', busq_grupo_marcado_sub: 'FOLLOW THE FLARES: THERE ARE MORE RAFTS', busq_grupo_marcado: 'POSITION REPORTED', busq_grupo_sub: 'MARK THEM WITH SMOKE INSIDE THE BLUE DOME', busq_grupo: 'RAFTS AT {h} O\'CLOCK!', zona_encontrada: 'YOU FOUND THE SINKING AREA', busq_humo_marca: 'THE SMOKE', busq_informa_grande: 'REPORTING POSITION', busq_informado: 'POSITION REPORTED', busq_prende_radar: 'SWITCH ON THE RADAR', busq_contador: 'RAFTS', busq_nafta: 'FUEL RUNNING LOW', busq_nafta_sub: 'FINISH THE SEARCH: WITHOUT FUEL THE NEPTUNE GOES DOWN', estanteHumo: 'SMOKE', estanteTanques: 'TANKS', ruedaTitulo: 'SECONDARY WEAPON', ruedaNada: 'EMPTY', ruedaSinBomba: 'NO BOMB', ruedaDesc_mk17: 'THE "BOMBOLA": HARD TO HIT AND TO SET OFF, BUT IT IS WHAT WE HAVE', ruedaDesc_brp: 'ALMOST NEVER FAILS', ruedaDesc_snakeye: 'ARMS INSTANTLY · LIGHT DAMAGE', ruedaDesc_tanque: 'LESS FUEL, MORE TOP SPEED', ruedaDesc_exocet: 'ANTI-SHIP · FROM AFAR', estanteSec: 'SECONDARY', estanteSinPrep: 'NOT AIMED', estanteVacio: 'EMPTY', estanteBomba: 'BOMB', busq_balsas_marca: 'THE RAFTS', tienda_titulo: 'Shop', concLinea: 'DEAD AHEAD', tiendaLejos: 'Only at Puerto Argentino', tiendaNuevas: 'New cards in', tiendaVacia: 'No cards left. Fly a while and they come back.', tiendaCargado: 'Fuel and bombs loaded', tienda_sub: 'BAM Malvinas · Fuel and bombs loaded · Buy with your points', tienda_puntos: 'Points: {n}', tienda_precio: 'Price: {n}', tienda_hint: '◄ ►  Pick   ·   ENTER  Buy   ·   ESC  Back to the runway', tienda_hintPad: '◄ ►  Pick   ·   ✕  Buy   ·   ◯  Back to the runway', tiendaFalta: 'Not enough points', tiendaComprada: '-{n} points', islasPuntos: 'POINTS', islasLeDiste: 'YOU HIT {n}', islasCasiA: 'IN THE WATER, RIGHT BY {n}', islasGolpe_balas: 'SCRATCHES ON THE HULL', islasGolpe_rebota: 'BOUNCED OFF THE DECK · NO PENETRATION', islasGolpe_atraviesa: 'WENT RIGHT THROUGH WITHOUT EXPLODING', islasGolpe_queda: 'STUCK INSIDE WITHOUT EXPLODING', islasGolpe_detona: 'IT EXPLODED!', islasGolpe_exocet: 'THE EXOCET HIT', islasGolpe_exocet_hunde: 'THE EXOCET SINKS HER!', islasEraNuestro: 'SHE WAS OURS!', islasHundido: '{n} IS SINKING', islasFuegoAmigo: 'FRIENDLY FIRE!', islasFuegoAmigoSub: 'IT WAS {n}', islasExoPerdido: 'THE EXOCET WAS LOST', islasExoPerdidoSub: 'BAD DATA: IT WENT INTO THE SEA', islasEyectado: 'EJECTED', rasDelta: 'NOT THIS LOW', rasDeltaSub: 'THE DELTA WING BLEEDS ENERGY IN A TIGHT TURN: CLIMB', eyecPremio_neutral: 'NEUTRAL ZONE · +{n} POINTS', eyecPremio_arg: 'AMONG OUR OWN · +{n} POINTS', islasTrabada: 'THE BOMB DID NOT RELEASE', islasTrabadaSub: 'HUNG ON THE RACK · TRY AGAIN', busq_entra: 'SEARCH AREA', zona_aviso: 'SEARCH AREAS', zona_aviso_sub: 'AT EACH ? AREA CLIMB AND SWITCH ON THE RADAR: THE HIGHER, THE FARTHER IT SEES', zona_barre: 'SWEEPING THE AREA', zona_barre_sub: 'THE HIGHER, THE BETTER THE CHANCE OF CONTACT', zona_barre_bajo: 'AT WAVE HEIGHT IT SEES NOTHING: CLIMB', zona_barre_nube: 'IN THE CLOUDS IT SEES NOTHING: DROP BELOW THEM', zona_vacia: 'NO CONTACT', zona_vacia_sub: 'THE AREA IS EMPTY · ON TO THE NEXT', zona_ultima: 'LAST SEARCH AREA', zona_ultima_vuelta: 'NO CONTACT HERE AND WE TURN BACK ONCE', zona_ultima_pierde: 'NO CONTACT HERE AND THE MISSION IS LOST', zona_vuelta: 'NO CONTACT: TURNING BACK', zona_vuelta_sub: 'HEADING BACK TO RÍO GRANDE OVER THE AREAS LEFT', zona_deducida: 'IT IS THE ONE LEFT', zona_deducida_sub: 'THE OTHERS WERE EMPTY: HEADING THERE', zona_contacto: 'CONTACT IN THE AREA', zona_contacto_sub: 'GO IN: FOLLOW THE FLARES AND SWITCH ON THE RADAR', busq_entra_sub: 'STAY UNDER THE CLOUDS · FUEL AND FLARES ARE LIMITED', busq_mancha_buscar: 'FIND THE SLICK', busq_mancha_buscar_sub: 'FOLLOW THE FLARES AND SWITCH ON THE RADAR NEAR EACH ONE', busq_mancha_radar: 'CONTACT: OIL SLICK', busq_beng_vacia: 'THEY ARE NOT HERE', busq_beng_vacia_sub: 'ON TO THE NEXT FLARE', busq_beng_barre: 'SWEEPING THE FLARE', busq_ind_espuma: 'FOAM', busq_ind_restos: 'DRIFTWOOD', busq_ind_cajon: 'A CRATE', busq_ind_bidon: 'A DRUM', busq_ind_algas: 'KELP', busq_ind_lobos: 'SEA LIONS', busq_nada: 'NOT THEM', busq_mancha: 'OIL SLICK', busq_mancha_sub: 'IT RUNS SOUTHEAST: THE RAFTS ARE DRIFTING THAT WAY', busq_balsas_buscar: 'FOLLOW THE SLICK SOUTHEAST', busq_balsas_buscar_sub: 'THE RAFTS ARE PAST ITS END', busq_balsas: 'RAFT AT {h} O\'CLOCK!', busq_balsas_sub: 'MARK THEM WITH SMOKE BEFORE YOU LOSE THEM', busq_marcar: 'DROP THE SMOKE FLARE LIKE A BOMB', busq_marcar_sub: 'INSIDE THE BLUE DOME · {n} LEFT', busq_perdidas: 'YOU LOST THEM', busq_perdidas_sub: 'THEY DRIFTED: SEARCH SOUTHEAST AGAIN', busq_humo_ok: 'SMOKE ON THE RAFTS', busq_humo_lejos: 'SMOKE TOO FAR FROM THE RAFTS', busq_humo_sub: '{n} LEFT', busq_sin_humo: 'NO MARKERS LEFT', busq_marcadas: 'RAFTS MARKED', busq_marcadas_sub: 'CLIMB ABOVE THE CLOUDS INSIDE THE DOME AND REPORT BY RADAR', busq_circulos: 'CLIMB OVER THE SMOKE AND SWITCH ON THE RADAR', busq_circulos_sub: 'ABOVE 260 m, NEAR THE SMOKE · {p}%', busq_tomadas: 'THE DESTROYER HAS YOU', busq_tomadas_sub: 'THE DESTROYERS ARE HEADING FOR THE RAFTS', busq_barrer: 'SWEEP THE AREA UNDER THE CLOUDS', busq_barrer_sub: 'SECTORS {n} OF 8', busq_barrido: 'AREA SWEPT', busq_barrido_sub: 'NOT A SINGLE SIGN · BACK TO RIO GRANDE', busq_fuera: 'YOU LEFT THE AREA', busq_fuera_sub: 'FOLLOW THE COMPASS', pauseClima: 'Weather: < {n} >', frioArranque: 'COLD START', islasClima: '{n}', islasClimaSub: 'WEST WIND {v} KNOTS · {t} °C', islasHielo: 'ICING', islasHieloSub: 'ICE ON THE WINGS: FIND WARMER AIR', islasEyectando: 'EJECTING', islasEncima: 'HARRIERS ON YOU', islasEncimaSub: 'BREAK: THEY WANT YOUR SIX', islasBajado: 'HARRIER DOWN', islasZonaGb: 'BRITISH RADAR', islasZonaGbSub: 'FLY LOW: THEY SEE YOU ABOVE 20 m', islasZonaArg: 'ARGENTINE RADAR ZONE', islasSeVan: 'THE HARRIERS BREAK OFF', islasSeVanSub: 'THEY WON\'T COME UNDER OUR GUNS', islasVienen: 'HARRIERS INBOUND', islasVienenSub: 'THE RADAR SAW YOU · {d} km', islasTeVe: 'THE RADAR SEES YOU', islasTeVeSub: 'GO LOW: THE TERRAIN HIDES YOU', islasEyectate: 'EJECT', islasEyecArma: 'EJECTION READY', eyecCorto: 'EJECT', islasEyecArmaSub: 'UP: EJECT', penaMuerte: '-{n} POINTS', eyecArr: 'PILOT SAFE · +{n} POINTS', eyecArrFin: 'PILOTS EJECTED x{c}  +{n}', exo_pil: 'FLY THE EXOCET', exo_pil_sub: 'HIT THE SHIP', exo_z_proa: 'BOW', exo_z_puente: 'BRIDGE', exo_z_maquinas: 'ENGINES', exo_z_popa: 'STERN', exo_justo: 'DEAD ON TARGET!', exo_media: 'HULL HIT · HALF POINTS', exo_erro: 'THE EXOCET MISSED', exo_techo: 'TOO HIGH: THE SHIP\'S RADAR SEES YOU', obj_fijado: 'TARGET LOCKED', rse_jet: 'FIGHTER', rse_helo: 'HELICOPTER', rse_lcu: 'LANDING CRAFT', rse_aatruck: 'AA TRUCK', rse_mast: 'FRIGATE', rse_aa: 'ANTI-AIRCRAFT', rse_manpad: 'MANPADS', rse_radar: 'RADAR', rse_depot: 'DEPOT', rse_fuel: 'FUEL', rse_tent: 'TENT', rse_bldg: 'BUILDING', rse_trench: 'TRENCH', rse_tower: 'TOWER', rse_balloon: 'BALLOON', rse_m: 'MISSILE', rse_m_wolf: 'SEA WOLF', rse_m_dart: 'SEA DART', rse_m_cat: 'SEA CAT', rse_m_aden: 'ADEN', eyecPuntosOk: 'YOU EJECTED · POINTS SAFE', islasObjetivo: 'TARGET: COASTAL BASE', islasObjetivoCorto: 'COASTAL BASE', islasObjetivoSub: 'FOLLOW THE COMPASS', islasObjDestruido: 'TARGET DESTROYED', islasObjDestruidoSub: 'MISSION ACCOMPLISHED',
    radarWave: '! SALVO x{n} !',
    sq_down: '{c} IS DOWN', sq_derribado: 'SHOT DOWN', mt_elimUn: 'SHOT DOWN BY A', mt_elimUna: 'SHOT DOWN BY A', mt_elimEl: 'SHOT DOWN BY THE', mt_elimLa: 'SHOT DOWN BY THE',
    mt_chocUn: 'YOU HIT A', mt_chocUna: 'YOU HIT A', mt_chocEl: 'YOU HIT THE', mt_chocLos: 'YOU HIT THE',
    mt_estr: 'YOU CRASHED INTO THE', mt_estrUn: 'YOU CRASHED INTO A', mt_estrUna: 'YOU CRASHED INTO A', mt_estrEl: 'YOU CRASHED INTO THE', mt_estrLa: 'YOU CRASHED INTO THE',
    mt_sin: 'YOU RAN OUT OF',
    mg_missile: 'MISSILE', mg_sidewinder: 'SIDEWINDER', mg_seadart: 'SEA DART', mg_seawolf: 'SEA WOLF', mg_seacat: 'SEA CAT', mg_seaslug: 'SEA SLUG',
    mg_caza: 'SEA HARRIER', mg_aden: 'ADEN CANNON', mg_gunfire: 'FLAK', mg_c45: '4.5" GUN', mg_aa: 'ANTI-AIRCRAFT FIRE', mg_popa: 'STERN GUNS',
    mg_estallido: 'EXPLOSION', mg_onda: 'BLAST WAVE',
    mg_helo: 'HELICOPTER', mg_jet: 'HARRIER', mg_balloon: 'BARRAGE BALLOON', mg_radiosonda: 'WEATHER BALLOON', mg_ship: 'SHIP',
    mg_aagun: 'AA GUN', mg_bldg: 'BRITISH OUTPOST', mg_radar: 'MOBILE RADAR', mg_flag: 'FLAGPOLE', mg_depot: 'DEPOT', mg_tree: 'TREE',
    mg_ballena: 'WHALE', mg_orca: 'ORCA', mg_fragata: 'FRIGATE', mg_lcu: 'LANDING CRAFT', mg_tower: 'TOWER', mg_portaaviones: 'CARRIER',
    mg_estrellaste: 'YOU CRASHED', mg_oerlikon: '20 MM OERLIKON', mg_bofors: '40 MM BOFORS', mg_gpmg: 'DECK SMALL-ARMS FIRE', mg_palos: 'MASTS', mg_wire: 'WIRES', mg_agua: 'WATER', mg_ola: 'WAVE', mg_terreno: 'GROUND',
    mg_cliff: 'CLIFF', mg_pared: 'HILLSIDE', mg_combustible: 'FUEL', mg_choque: 'COLLISION', muerte_eyecto: 'PILOT EJECTED · SAFE', muerte_agua: 'INTO THE SEA', muerte_suelo: 'INTO THE GROUND', muerte_nafta: 'OUT OF FUEL', muerte_lo: '{c}', muerte_choque: 'COLLIDED WITH {c}', muerte_choqueSolo: 'COLLISION', sq_take: '{c} TAKING COMMAND', sq_proximo: 'Next pilot takes command of the flight', sq_atras: '{c} DROPS BACK',
    sq_dmg: '{c} DAMAGED — RETURNING TO BASE',
    sq_yours: 'YOU HAVE CONTROL!', sq_last: '! LAST AIRCRAFT !',
    sq_spent: '{c} IS OFF THE RUN',
    dead_out: 'OUT OF ACTION', dead_rescate: 'RESCUED',
    bar_fuel: 'FUEL', bar_cannon: 'CANNON 20MM', bar_overheat: 'OVERHEAT', su_listo: 'READY', su_ubicado: 'LOCATED', su_buscando: 'SEARCHING', su_sinUbicar: 'NOT LOCATED', su_trabada: 'JAMMED', su_recarga: 'RELOADING', su_poscomb: 'AFTERB.', su_chafitas: 'CHAFF', bar_trabado: 'GUN JAMMED', bar_fuelLow: 'LOW FUEL', gas_seco: 'NO FUEL', ab_sinCarga: 'AFTERBURNER EMPTY', ab_sinNafta: 'NO FUEL', ab_rota: 'AFTERBURNER BROKEN', ab_potencia: 'NOT ENOUGH POWER',
    ch_rapidoTab: 'TOO FAST',
    ch_rapido_1: "Ease off, I can't keep up! Slow to {v} km/h.",
    ch_rapido_2: 'Who do you think I am, the Flash? Slow to {v}.',
    ch_rapido_3: "This is a Hercules, not a Mirage. Hold {v} km/h.",
    ch_rapido_4: "At that pace all I can fill you with is wind. Slow to {v}.",
    ch_rapido_5: 'Kid, I fly four props and a full belly. {v} km/h or nothing.',
    ch_rapido_6: 'Want fuel? Brake a little: {v} km/h.',
    ch_rapido_7: "All I see is your tail. Slow to {v}, I'll wait.",
    ch_rapido_8: "Slower, you'll rip the hose off. {v} km/h.",
     ras_contacto: 'CONTACT LOST', ras_contactoSub: 'RADAR CAN\'T SEE YOU', ras_bono: 'RASANTE BOMB ×{k}',
    bar_tempo: 'FOCUS', tempoMas: 'MAXIMUM FOCUS', tempoOn: 'FOCUS', tempoOff: 'REAL TIME', tempoReady: '! FOCUS READY — [4] !',
    bar_chancha: 'TANKER', ch_ready: '! TANKER READY — [J] !',
    bar_rasante: 'RASANTE',
    mult_perfect: 'PERFECT',
    mult_rasante: 'LOW PASS',
    poder_listo: 'READY',
    ras_alto: 'TOO HIGH',
    inter_dia: 'THE NEXT DAY',
    ch_call: 'TANKER, TANKER, HALCÓN HERE — RUNNING DRY',
    ch_ack: 'Tanker here. Copy, Halcón.',
    ch_come: 'The old sow never quits. On my way.',
    ch_eta: 'TANKER IN {s}',
    ch_arriba: 'Climb up, soldier. Take your fuel.',
    ch_connect: 'Plugged in — hold it there',
    ch_drop: 'You dropped off — come back',
    ch_zona: 'Stay inside the refueling zone!',
    ch_quieto: "DON'T MOVE WHILE REFUELING, OR THE HOSE COMES OFF",
    ch_full: 'Help yourself. See you down there.',
    ch_bye: 'Heading home, Halcón. Good luck.',
    ch_early: 'NOT YET, HALCÓN. HANG ON.',
    chAv_viene: 'TANKER INBOUND', chAv_recarga: 'TANKER REFUELING', chAv_vieneS: 'TANKER INBOUND {s}s', chAv_noLista: 'TANKER NOT READY', chAv_usada: 'TANKER USED', chAv_fueraZona: 'OUT OF ZONE', chAv_noPuede: 'NO TANKER', chAv_noAlcanza: 'NOT ENOUGH', chAv_ciclo: 'THE TANKER COMES ON ITS OWN', chAv_cicloGastada: 'NO EXTRA · TANKER IN {n} SHIPS', chAv_cicloEste: 'NO EXTRA · TANKER ON THIS SHIP', chAv_ruta: 'NO TANKER ON CALL', chAv_rutaKm: 'TANKER ON THE ROUTE: {km} km', chAv_espera: 'TANKER IN {t}', chAv_rojo: 'TANKER WHEN FUEL IS RED', chAv_radarBaja: 'IN RADAR: GO LOW AND SHE COMES LOW',
    ch_used: 'I FILLED YOU ONCE TODAY. THAT IS ALL.',
    ch_radar: 'THE TANKER DOES NOT ENTER RADAR COVER',
    ch_lista: 'READY',
    ch_viene: 'On my way. Stay high.',
    ch_aca: 'Here I am. To the basket.',
    ch_upa: 'Don\'t let go. We\'ll carry you home.',
    ch_broken: 'THE OLD SOW DOES NOT COME SOUTH ANYMORE.',
    ola_gigante: 'ROGUE WAVE!', ola_gigante_sub: 'CLIMB — ABOVE THE RADAR',
    ch_sinsonda: 'The Dagger has no probe: no sow for you.',
    m5_boca: 'PUMA: There it is. The wolf\'s mouth. We go in, we drop, we get out.',
    m5_salida: 'PUMA: It opens up. Open sea ahead — and the Ardent waiting.',
    m4_radio1: 'CONDOR: Logging positions. Two northeast, heading south.',
    m4_radio2: 'GITANO: Where do you get all that, Condor?',
    m4_radio3: 'CONDOR: From a fishing boat called Narwal.',
    m4_radio4: 'PUMA: They are not military. And deeper in than us.',
    m4_radio5: 'CONDOR: From a fishing boat called Narwal.',
    m4_radio6: 'GITANO: …A fishing boat?',
    m4_radio7: 'CONDOR: Seventy meters. Casts the net, hauls it in, casts it again.',
    m4_radio8: 'GITANO: Hold on! The British fleet sails right past some guys who are out fishing?',
    m4_radio9: 'CONDOR: Past them, behind them and over them. For three weeks now.',
    m4_radio10: 'GITANO: …Three weeks in there. And who are those guys? Navy?',
    m4_radio11: 'CONDOR: One officer on board. The rest, fishermen.',
    m4_radio12: 'VASCO: Nothing to shoot with.',
    m4_radio13: 'PUMA: They are not military, Gitano. And they are deeper in than us.',
    m5_radio1: 'CONDOR: Plata flight, positions. Activity at San Carlos. Several units.',
    m5_radio2: 'GITANO: Several how many, Condor?',
    m5_radio3: 'CONDOR: Several. I have no number.',
    m5_radio4: 'GITANO: What do you mean no number? Last time you even gave me their speed.',
    m5_radio5: 'GITANO: Condor. Ask the fishing boat.',
    m5_radio6: '...',
    m5_radio7: 'GITANO: Condor. The fishing boat.',
    m5_radio8: 'CONDOR: It has not transmitted in twelve days.',
    m5_radio9: 'GITANO: …Copy.',
    m5_radio10: 'PUMA: Close formation. Going in.',
    ch_nozone: 'NOBODY GOES IN THERE, HALCÓN.',
    // PAUSE menu
    pauseTitle: 'Paused',
    pauseResume: 'Resume', pauseCartas: 'View upgrades', pauseControls: 'Controls',
    cartas_activas: 'Active', cartas_usadas: 'Used', cartas_ninguna: 'No upgrades chosen yet', cartas_usada: 'Used', cartas_pie: '< >  Upgrades     ENTER / ESC  Back', cartas_piePad: '◄ ►  Upgrades     ✕ / ◯  Back', pauseSaveRow: 'Save game',
    pauseQuit: 'Quit mission',
    pauseReiniciar: 'Restart',
    pauseSaved: 'Game saved',
    pauseHint: '[ESC] Resume', pauseHintPad: 'START · ◯  Resume',
    // saves
    saveNew: '+ New save',
    saveOver: 'Picking one overwrites it',
    savesTitle: 'Saved games',
    savesEmpty: 'No saved games',
    missionShort: 'Mission {n}',
    // STORY submenu
    campTitle: 'Story',
    campSecContinue: 'Continue', campSecNew: 'New game',
    campContinue: 'Saved games',
    campContinueDesc: 'Pick up where you left off',
    campC1Desc: 'Campaign 1 — May 1982',
    campC2Desc: 'Campaign 2',
    campSoon: 'Coming soon',
    libroEnDesarrollo: 'In development', libroProximamente: 'Coming soon', libroSecProximas: 'Coming soon', libroSinFecha: 'Date to be confirmed',
    libroSalidasDia: '{n} sorties that day',
    libroOrdenFechas: 'By date', libroOrdenMisiones: 'By mission',
    campSecCampanas: 'Campaigns', campSecLibro: 'Flight log',
    campAtrasDesc: 'Back to Story',
    campCampanasDesc: 'The story, mission by mission', campLibroDesc: 'Real sorties of the war, one by one',
    campBloqueada: 'Coming soon',
    libroHora_lanzamiento: 'launch', libroHora_despegue: 'take-off', libroHora_ataque: 'attack', libroHora_mancha: 'the oil slick',
    libroElegir: 'Choose your flight',
    libroCantN: '{n} aircraft',
    libroCant: '{n} aircraft · same load',
    libroCant1: 'Single aircraft',
    libroMision: 'Mission',
    libro_r3_harrier: 'HALCÓN 2: Harrier! Harrier!',
    libro_r4_buque: 'HALCÓN 2: Enemy ship at three o\'clock!',
    libro_r4_quiebre: 'LIBRA: Break point. This is as far as I take you: go down to the deck. Good luck, guys!',
    libro_r4_recibido: 'PERRO 1: Copy, Libra. Thanks. Head home safe.',
    libro_radar_silencio: 'HALCÓN 2: We are about to enter radar coverage. Radio silence from now on. No emissions: let\'s not wake up their radars.',
    sis_danado: 'DAMAGED', sis_fuera: 'OUT',
    sis_placa: 'SHIP DEFENCES', sis_placa_fuera: 'OUT: {l}', sis_placa_danado: 'DAMAGED: {l}',
    sis_pero: 'But you left her without {l}.', sis_pero_danado: 'But you damaged {l}.',
    sis_r_lanz: '{n} out! It can\'t fire!', sis_r_dir: 'You blinded the {n}! They\'re firing blind!',
    sis_r_909: 'The {n} is down! We can climb!', sis_r_45: 'The {n} turret is silent!',
    sis_r_aa: 'You silenced a {n}!',
    thr: 'THR', thr_dead: 'NO THR',
    hud_vida: 'HEALTH',
    obj_m: ' m',
    title: 'R A S A N T E', subtitle: 'Battle for Malvinas · South Atlantic · 1982',
    tip1: 'Lower = more points. Grazing gives a bonus.',
    tip2: 'The afterburner doubles the score and burns fuel.',
    tip3: 'Too high = radar detects you.',
    startPrompt: 'Take off',
    selTitle: 'Choose your aircraft',
    selHint: '<  >  choose      ENTER / tap  take off',
    modePrompt: 'Game modes',
    pressStart: 'Press any key to start', modeQuit: 'Quit', modeQuitDesc: 'Close the game',
    modeOptions: 'Options', modeOptionsDesc: 'Language and game settings',
    optTitle: 'Options', optLang: 'Language', brujula_oeste: 'W',
    optFondo: 'Backdrop', optFondo_negro: 'Black', optFondo_resplandor: 'Glow',
    optCrt: 'CRT effect',
    optPantalla: 'Display', optPantalla_completa: 'Fullscreen', optPantalla_ventana: 'Windowed', optPantalla_sinbordes: 'Borderless', optAlReiniciar: 'On restart', optTamano: 'Window size', optTamano_disp: 'Device', optEscala: 'Scaling', optEscala_entera: 'Pixel perfect', optEscala_llenar: 'Fill', optVsync: 'VSYNC',
    optHorizon: 'Horizon',
    optHzActivo: 'On', optHzApagado: 'Off', optHzFix: 'Fixed', optHzMoves: 'On maneuvers', optHzAll: 'Full',
    optHzFree: 'Free 360°  [Q] [E]',
    optControl: 'Control', optMando: 'Controller', optMando_auto: 'Automatic', optMando_teclado: 'Keyboard & mouse', optMando_pad: 'Gamepad',
    optCtrlDirect: 'Direct', optCtrlBank: 'Bank to turn', optCtrlMira: 'Aim',
    optNet: 'Radar mesh',
    optNetOff: 'Off', optNetEnter: 'On entering', optNetAlways: 'Always',
    optKeys: '[↑] [↓] Select      [ENTER] [>] Change      [ESC] Back',
    optKeysSecc: '[↑] [↓] Select      [ENTER] [>] Open      [ESC] Back', optKeysSeccPad: '▲ ▼ Select      ✕ Open      ◯ Back',
    optKeysEdit: '[<] [>] Adjust      [ENTER] [ESC] Done', optKeysPad: '▲ ▼ Select      ✕ Change      ◯ Back', optKeysEditPad: '◄ ► Adjust      ✕ ◯ Done',
    optSecGeneral: 'General', optSecPantalla: 'Video', optSecVuelo: 'Flight',
    optdLang: 'The game language.',
    optdPantalla: 'Fullscreen, windowed or borderless.',
    optdTamano: 'The window size. Windowed mode only.',
    optdEscala: 'Pixel perfect: even pixels. Fill: covers the whole screen.',
    optNitidez: 'Sharpness', optNitidez_alta: 'High', optNitidez_baja: 'Low',
    optdNitidez: 'High: text, needles and dashboard at your screen resolution. Low: as before, lighter for low-end computers.',
    optUpgrade: 'Upgrade', optdUpgrade: 'All the new visual improvements together: sea, sky, land, rain, aircraft, ships, soldiers, animals, the gunsight, explosions, bombs, tracers, missiles and the sound barrier. Turned off, the game looks as it did before.',
    optUnaImagen: 'One image', optdUnaImagen: 'Trial: scanlines and grain over everything, sky light on the dashboard, and dialogs in pixels, so the dashboard and the world read as one image.',
    optdVsync: 'Stops the picture from tearing. Applies on restart.',
    optLimFps: 'FPS limit', optLimFps_no: 'No limit', optLimFps_mitad: 'Half the monitor',
    optdLimFps: 'Eases the graphics card. 60 may stutter if the monitor is not 60, 120 or 240 Hz. Half works from 100 Hz up.',
    optFps: 'FPS', optdFps: 'Shows the frames per second at the top left, outside the game.',
    optdFondo: 'What you see around the game.',
    optdCrt: 'Old TV effect.',
    optDaltonico: 'Color-blind mode', optdDaltonico: 'Changes the colors that get mixed up and adds a symbol to each warning: on the gauges, the squadron, the compass and the bombsight.',
    optdTemblor: 'The screen shakes with hits and explosions.',
    optdSonidoTodo: 'Turns all sound on or off.',
    optdVol_musica: 'Music volume. At 0 it turns off.',
    optdVol_ambiente: 'Volume of the world and the enemies.', optdVol_unidad: 'Volume of your plane.',
    optdTemaVuelo: 'What music plays while you fly.',
    optdMando: 'Keyboard or gamepad. Automatic uses the last one you touched.',
    optdInvX: 'Flips left and right.',
    optdZonaM: 'How far the stick must move before it responds.',
    optdControles: 'The list of keys and buttons.',
    optVistaIslas: 'Islands view', optVistaIslas_atras: 'Chase', optVistaIslas_cabina: 'First person', optVistaIslas_arriba: 'Top-down',
    optdVistaIslas: 'Where you see the plane from when flying over the islands map.',
    optdMejoras: "Turn each of Pichon's maneuvers and loadouts on or off.",
    optdInvY: 'Flips up and down.', optdVibra: 'The gamepad rumbles with hits and shots.',
    optdControl: 'How the plane responds to the arrows.', optdHorizon: 'On: the world tilts when the plane turns. Off: it stays level.',
    optdAim: 'The sight stays fixed ahead of the plane, or the mouse moves it.', optdMira: 'The shape of the sight.',
    optdDirector: 'In Survival and Death Cycle, difficulty adjusts to how you play.',
    optSecSonido: 'Sound', optSonidoTodo: 'All sound', optMusicaOn: 'Music', optTemaVuelo: 'In-flight music', optTemaAzar: 'Mixed', optTemaInstr: 'Instrumental only', optTemaVocal: 'Vocal only', optMusSin: 'No music', optVol_musica: 'Music volume', optVol_ambiente: 'Ambient volume', optVol_unidad: 'Unit volume',
    optSecJuego: 'Game', optSecControl: 'Controls & flight', optSecPartida: 'Run',
    optSecAmbiente: 'Weather',
    optNoteAmbiente: 'Sky and Water are set by the campaign each mission', optNoteAmbienteK: '', optNoteAmbienteP: '',
    optSecMapa: 'Map  ·  Survival and Death Cycle only',
    optSecCiclo: 'Death Cycle only', optSecArena: 'Sacred Minutes only',
    optSecDev: '— DEV only: development tools, hidden from players —',
    optSecDebug: 'Debug  ·  development tools',
    optYes: 'Yes', optNo: 'No',
    optMira: 'Reticle', optMoves: 'Maneuvers',
    optAim: 'Sight', optAimFixed: 'Fixed', optAimFree: 'Free (mouse)',
    optDirector: 'Adaptive difficulty',
    optVibra: 'Vibration', optVibra_si: 'On', optVibra_suave: 'Soft', optVibra_no: 'Off',
    mejdVibra: 'The gamepad rumbles when you touch the water, take bullets or damage, release each load and fire the cannon', mejkVibra: 'Gamepad only',
    optGas: 'Throttle mode', optGas_gas: 'Normal', optGas_fija: 'Steady', optGas_planeo: 'Soft · Charge', optGas_planeo_m: 'Soft · Hold', optGas_reg: 'Regulator',
    optInvY: 'Y axis', optInvYNo: 'Up climbs', optInvYYes: 'Inverted',
    optInvX: 'X axis', optInvXNo: 'Normal', optInvXYes: 'Inverted',
    optZonaM: 'Stick deadzone', optZonaM_chica: 'Small', optZonaM_media: 'Medium', optZonaM_grande: 'Large',
    optTemblor: 'Screen shake', optTemblor_si: 'On', optTemblor_suave: 'Soft', optTemblor_no: 'Off',
    optSquad: 'Flight', optSquadSolo: 'Solo',
    optDmg: 'Aircraft damage',
    optDmg_squad: 'Flight', optDmg_integ: 'Integrity', optDmg_visual: 'Integrity (visual)',
    optRelevo: 'When a plane is lost',
    optRelevo_auto: 'By game mode', optRelevo_dmg: 'Limps home', optRelevo_kill: 'Shot down',
    optPasadaSlow: 'Run-in slow motion',
    esquivo: 'DODGED', misilAviso: 'SIDEWINDER',
    dmg_ok: 'AIRCRAFT OK', dmg_hit: 'LIGHT DAMAGE',
    dmg_dmg: 'DAMAGED — NO AFTERBURNER', dmg_crit: 'CRITICAL — BASICS ONLY',
    optFuel: 'Fuel', optEnergy: 'Energy',
    optEnemies: 'Enemies', optEnemiesOn: 'Moving', optEnemiesOff: 'Static',
    optSky: 'Sky',
    optSkyDusk: 'Dusk', optSkyNight: 'Night', optSkyStorm: 'Storm',
    optSkyClear: 'Clear', optSkyCloudy: 'Overcast', optSkySun: 'Full sun',
    optSkyMoon: 'Full moon', optSkyDawn: 'Dawn',
    ola_call: 'WALL OF WATER AHEAD',
    optWater: 'Water', optWaterSea: 'Sea', optWaterViolet: 'Violet',
    optWaterAuto: 'Auto (follows sky)', optWaterStorm: 'Storm', optWaterNight: 'Night',
    optWaterSun: 'Turquoise', optWaterDawn: 'Dawn',
    optNoteAgua3D: 'TEST — with 3D water the dodgeable waves are NOT drawn (they still kill).',
    optAgua3D: '3D water (corridor)', optAgua3D_2d: 'no', optAgua3D_3d: 'yes',
    optNote3D: 'TEST — the three layers apply to the climax AND the corridor. No gameplay.',
    optDuo3D: 'Ship takes the weather', optDuo3D_on: 'yes', optDuo3D_off: 'no',
    optBruma3D: 'Layered haze', optBruma3D_on: 'yes', optBruma3D_off: 'no',
    optAves3D: 'Bird flocks', optAves3D_on: 'yes', optAves3D_off: 'no',
    optBlur: 'Afterburner blur', optBrillo: 'Bloom', optBorde: 'Rim light', optBlurOn: 'yes', optBlurOff: 'no',
    optRain: 'Rain', optRainOff: 'No', optRainDrizzle: 'Drizzle', optRainRain: 'Rain', optRainStorm: 'Storm',
    optMarco: 'War fog',
    optMarco_off: 'Off', optMarco_bruma: 'Haze', optMarco_focus: 'Focus',
    optZigzag: 'Winding corridor',
    optZigzag_0: 'Straight', optZigzag_1: 'Gentle', optZigzag_2: 'Alley',
    optZigzag_3: 'Left shore', optZigzag_4: 'Right shore',
    optBarreras: 'Alley barriers',
    optBarreras_0: 'None', optBarreras_1: 'Few', optBarreras_2: 'Many',
    optNoteBarreras: 'They close the corridor across: you go over or under. Only with hillsides on BOTH sides.',
    optTerrain: 'Terrain', optTerrainSea: 'Sea', optTerrainLand: 'Land', optTerrainCoast: 'Coast',
    optWind: 'Wind',
    optFog: 'Fog', optFogOff: 'No', optFogLight: 'Thin', optFogThick: 'Near zero',
    optFogLen: 'Fog bank length', optFogLen0: 'Short', optFogLen1: 'Medium', optFogLen2: 'Long', optFogLen3: 'Very long',
    optObst: 'Obstacles', optObst0: 'None', optObst1: 'Few', optObst2: 'Normal', optObst3: 'Many',
    optBombs: 'Bombing', optBombs0: 'None', optBombs1: 'Light', optBombs2: 'Normal', optBombs3: 'Heavy',
    optCoast: 'Coastline', optCoastShort: 'Short', optCoastMid: 'Normal', optCoastLong: 'Long',
    optRunway: 'Runway',
    optCliff: 'Cliff',
    optStart: 'Start', optStartRunway: 'Runway', optStartAir: 'Airborne',
    optMeters: 'Meters', optShip: 'Ship',
    optHitboxes: 'Hitboxes', optDevcam: 'Camera mode', optDevcamOff: 'Normal', optDevcamOn: 'Free',
    optMejoras: "Pichón's upgrades", optMejorasGo: 'View',
    mejTitle: "Pichón's upgrades",
    mejSecPiruetas: "Pichón's moves", mejSecCarga: "Pichón's loadout", mejSecPuesto: 'Pilot station',
    mejOn: 'On', mejOff: 'Off',
    mejWhat: 'What it does', mejHowto: 'How to do it',
    mejKeys: '[↑] [↓] Select      [←] [→] On / off      [ESC] Back', mejKeysPad: '▲ ▼ Select      ◄ ► On / off      ◯ Back',
    mejdMoves: 'Master switch: turns all maneuvers off at once',      mejkMoves: 'tap sequences',
    mejdControl: 'What the arrows do: push sideways or roll',         mejkControl: '← →',
    mejdHorizon: 'How much the world tilts when the plane rolls',     mejkHorizon: 'Q E  ·  right stick',
    mejdAim: 'Sight locked ahead of the plane, or moved by mouse',    mejkAim: 'CAPS LOCK  ·  mouse',
    mejdMira: 'Which of the nine reticles is drawn',                  mejkMira: '—',
    mejdDirector: 'In Survival and Death Cycle: it pushes harder when you cruise, and gives you a breather when you are getting hit',  mejkDirector: 'Endless modes only',
    mejdGas: 'Normal: let go and you drop. Steady: up and down like left and right, altitude stays. Soft: the same, but without the LT gauge (left SHIFT) it settles down; Charge fills it and it drains, Hold holds while pressed',  mejkGas: 'W · S · left stick',
    mejdInvY: 'Whether up climbs or dives. Keyboard and stick, every mode',  mejkInvY: 'W · S · left stick',
    mejdNet: 'The mesh marking the altitude where radar begins',      mejkNet: '—',
    mejdEnergy: 'Altitude and speed trade off: diving accelerates',   mejkEnergy: 'W  ·  S',
    optSecCtrl: 'Controls',
    optColKb: 'Keyboard', optColPad: 'Gamepad',
    ctrlFly: 'Dodge',           ctrlFlyK: 'A   ·   D',          ctrlFlyP: 'left stick ← →',
    ctrlGas: 'Climb ↑', ctrlGasK: 'W',                 ctrlGasP: 'left stick up',
    ctrlDive: 'Dive',           ctrlDiveK: 'S',                 ctrlDiveP: 'left stick down',
    ctrlGasSube: 'Throttle up', ctrlGasBaja: 'Throttle down', regCorte: 'ENGINE OVERHEATED', ctrlRegAux: 'Throttle: + right stick ▲ ▼',
    ctrlMant: 'Throttle', ctrlMantK: 'L SHIFT',                   ctrlMantP: 'LT held',
    ctrlGun: 'Fire cannon',     ctrlGunK: 'SPACE',      ctrlGunP: '✕',
    ctrlMsl: 'Release secondary weapon', ctrlMslK: 'Q   ·   Z',     ctrlMslP: '□',
    ctrlSecund: 'Select secondary weapon', ctrlSecundK: 'NUM 8  ·  1 2', ctrlSecundP: 'd-pad ▼ + right stick',
    ctrlBoost: 'Engage afterburner', ctrlBoostK: 'R SHIFT   ·   C',    ctrlBoostP: 'R2',
    ctrlBrake: 'Airbrake',      ctrlBrakeK: 'L SHIFT + ↑  ·  G',          ctrlBrakeP: 'LT + right stick ▲',
    ctrlTurn: 'Combat turn (3D)', ctrlTurnK: 'W  S  S',          ctrlTurnP: 'left stick ↑ ↓ ↓',
    ctrlPips: 'Energy pips (3D)', ctrlPipsK: '3',               ctrlPipsP: 'd-pad ▲',
    ctrlRoll: 'Roll / 360° roll', ctrlRollK: '← →',     ctrlRollP: 'right stick ← →',
    ctrlPan: 'Look up / down',  ctrlPanK: '↑',        ctrlPanP: 'right stick ↓',
    ctrlMoves: 'Maneuvers',     ctrlMovesK: 'tap sequences',    ctrlMovesP: 'both sticks',
    ctrlBombaBuque: 'Bomb the ship', ctrlBombaBuqueK: 'hold ↓ + ⛴ + ENTER', ctrlBombaBuqueP: '⛴ + right stick ▼ + R3',
    ctrlCielo: 'Vertical climb', ctrlCieloK: 'L SHIFT + ↑ (cobra) → W W W', ctrlCieloP: 'LT + right stick ↑ (cobra) → left stick ↑ ↑ ↑',
    ctrlBarrena: 'Vertical dive', ctrlBarrenaK: 'L SHIFT + ↑ (cobra) → S S S', ctrlBarrenaP: 'LT + right stick ↑ (cobra) → left stick ↓ ↓ ↓',
    tutC_bombardea: 'BOMB THE SHIP', tutC_cielo: 'CLIMB VERTICAL UP TO THE CLOUDS', tutC_barrena: 'NOW DIVE VERTICAL', demoAtras: 'BACK',
    ctrlBomba: 'Bomb run and drop', ctrlBombaK: '↓ + ENTER', ctrlBombaP: 'right stick ▼ + R3', ctrlTonel: 'Barrel roll',   ctrlTonelK: 'D D  ·  A A',  ctrlTonelP: 'left stick → →',
    ctrlHands: 'zigzags: left hand · rolls: right hand', ctrlHandsK: '', ctrlHandsP: '',
    ctrlWasd: 'with the Free sight, the arrows fly again', ctrlWasdK: '', ctrlWasdP: '',
    ctrlArena: 'in 3D you fly the same: A D turn, let go of W and you sink', ctrlArenaK: '', ctrlArenaP: '',
    ctrlBombs: 'in the pass, the bomb drops the stick', ctrlBombsK: '', ctrlBombsP: '',
    ctrlSame: 'this table is the same in all four modes', ctrlSameK: '', ctrlSameP: '',
    ctrlBoth: 'everything is playable on keyboard OR gamepad, no exceptions', ctrlBothK: '', ctrlBothP: '',
    ctrlAim: 'Lock sight', ctrlAimK: 'CAPS LOCK · mouse', ctrlAimP: 'always fixed',
    mandoFrenoLT: 'AIRBRAKE (WITH LT)', ctrlDireccion: 'Flight direction', ctrlMiraB: 'Aim secondary weapon', ctrlMiraSec: 'Aim secondary weapon', ctrlRbSec: '+ A: launch it', ctrlMiraBK: '↓ held', ctrlMiraBP: 'hold right stick ▼',
    ctrlTiraB: 'Drop bomb', ctrlTiraBK: 'ENTER', ctrlTiraBP: '□',
    ctrlTren: 'Gear (landing)', ctrlTrenK: 'T',                 ctrlTrenP: '□',
    ctrlTempo: 'Trigger focus', ctrlTempoK: 'E   ·   4',       ctrlTempoP: 'R1',
    ctrlChancha: 'Call Hercules', ctrlChanchaK: 'NUM 6  ·  3',      ctrlChanchaP: 'd-pad ►',
    ctrlTanques: 'Drop tanks', ctrlTanquesK: 'B', ctrlTanquesP: '□',
    ctrlChapitas: 'Drop chaff', ctrlChapitasK: 'R   ·   H', ctrlChapitasP: '◯',
    ctrlCambio: 'Swap pilot', ctrlCambioK: 'NUM 2  ·  P', ctrlCambioP: 'no button',
    ctrlInv: 'Invert Y axis',   ctrlInvK: 'Options: Y axis',    ctrlInvP: 'Options: Y axis',
    ctrlRasante: 'Hit rasante', ctrlGunRas: 'Fire cannon / hit rasante', ctrlEyectaRas: 'Eject / hit rasante', ctrlRasanteK: '5',             ctrlRasanteP: 'd-pad ▲ · ✕',
    ctrlMantBaja: 'Throttle down', ctrlMantBajaK: 'L SHIFT + ↓  ·  L SHIFT + WHEEL', ctrlMantBajaP: 'right stick ▼ + R3',
    ctrlMantPReg: 'right stick ▲ + R3', ctrlBrakePReg: 'L3', ctrlGunPReg: '✕  ·  LB', ctrlBombaBuquePReg: 'hold LT + ⛴ + □', ctrlBombaPReg: 'hold LT + □', ctrlMiraBPReg: 'hold LT',   // el joystick de siempre (tuning.js MANDO_NUEVO)
    // (24/12) con la mano derecha en el MOUSE
    ctrlGunKMou: 'SPACE  ·  CLIC_IZQ', ctrlMiraBKMou: 'hold CLIC_DER', ctrlMslKMou: 'CLIC_DER + CLIC_IZQ', ctrlTiraBKMou: 'CLIC_DER + CLIC_IZQ', ctrlTanquesKMou: 'CLIC_DER + CLIC_IZQ', ctrlBombaKMou: 'CLIC_DER + CLIC_IZQ', ctrlBombaBuqueKMou: 'CLIC_DER + ⛴ + CLIC_IZQ',
    ctrlRollKMou: 'Q  ·  E', ctrlSecundKMou: '1  ·  2  ·  CLIC_RUEDA', ctrlEyectaKMou: 'hold Q + E', ctrlMantKMou: 'R  ·  WHEEL', ctrlMantBajaKMou: 'F  ·  WHEEL',
    // (24/12) EL JOYSTICK NUEVO (tuning.js MANDO_NUEVO): lo que no esta aca es lo de `…PReg`; `…PNue` queda para el HOTAS
    ctrlMantPJoy: 'd-pad ▲', ctrlMantBajaPJoy: 'd-pad ▼', ctrlGunPJoy: '✕  ·  RT', ctrlSecundPJoy: 'R3 + right stick', ctrlBoostPJoy: 'LB', ctrlChanchaPJoy: 'SELECT', ctrlRasantePJoy: '✕', ctrlCambioPJoy: 'd-pad ►', ctrlMslPJoy: 'LT + □', ctrlTiraBPJoy: 'LT + □', ctrlTanquesPJoy: 'LT + □',
    mandoR3Arma: 'R3 + MOVE: PICK WEAPON', ctrlMslMira: 'While aiming, release weapon',
    ctrlMantPNue: 'd-pad ▲', ctrlMantKReg: 'R', ctrlMantBajaPNue: 'd-pad ▼', ctrlMantBajaKReg: 'F', ctrlBrakePNue: '□', ctrlBrakeKReg: 'Z',
    ctrlGunPNue: 'RT', ctrlMiraBPNue: 'hold LT', ctrlMslPNue: 'LT + RT', ctrlMslKReg: '↓ + SPACE', ctrlTiraBPNue: 'LT + RT', ctrlTiraBKReg: '↓ + SPACE',
    ctrlBombaBuquePNue: 'hold LT + ⛴ + RT', ctrlBombaBuqueKReg: '↓ + ⛴ + SPACE', ctrlBombaPNue: 'hold LT + RT', ctrlBombaKReg: '↓ + SPACE',
    ctrlSecundPNue: 'd-pad ►', ctrlSecundKReg: '1  ·  2', ctrlBoostPNue: 'LB', ctrlBoostKReg: 'L SHIFT', ctrlRollKReg: '← →  ·  Q E',
    ctrlTempoKReg: 'X', ctrlChapitasKReg: 'C', ctrlRadarKReg: 'G', ctrlChanchaPNue: 'SELECT', ctrlChanchaKReg: '3', ctrlTanquesPNue: 'LT + RT', ctrlRasantePNue: '✕', ctrlRasanteKReg: 'V',
    ctrlTallerKReg: 'T the one flying  ·  Y all', ctrlEyectaKReg: 'hold Q + E (or ← + →)', ctrlGasEyecta: 'Throttle up / eject', ctrlGunMira: 'Cannon / while aiming, release', ctrlFrenoTren: 'Brake',
    ctrlEyectaPrep: 'Arm ejection (5 s)', ctrlEyectaPrepK: 'gamepad only', ctrlEyectaPrepP: 'd-pad ◄',
    ctrlEyecta: 'Eject', ctrlEyectaK: 'hold ← + → (or Q + E)',  ctrlEyectaP: 'd-pad ▲ · LB + RB',
    ctrlTaller: 'Back to base for repairs (For the Homeland · Cycle)', ctrlTallerK: 'R the one flying  ·  SHIFT + R all', ctrlTallerP: 'd-pad ◄',
    ctrlEspecial: 'Fire tertiary weapon',
    ctrlRadar: 'Radar (hold)', ctrlRadarK: 'F   ·   Y',   ctrlRadarP: '△',
    ctrlMapa: 'Map (The Islands)', ctrlMapaK: 'M', ctrlMapaP: '—',
    ctrlMusic: 'Change music', ctrlMusicK: 'N',        ctrlMusicP: '—',
    ctrlPause: 'Pause',         ctrlPauseK: 'ESC',              ctrlPauseP: 'START',
    ctrlCat_disposicion: 'Layout', mandoTituloRaton: 'Keyboard + mouse', mandoRaton: 'Move the mouse: the sight. The left hand stays on the keyboard; the arrows are not needed.', mandoCLIC_IZQ: 'LEFT CLICK', mandoCLIC_DER: 'RIGHT CLICK', mandoCLIC_RUEDA: 'WHEEL CLICK', ctrlCat_movilidad: 'Movement', ctrlCat_armas: 'Weapons', ctrlCat_piruetas: 'Stunts', ctrlCat_escuadrilla: 'Flight', ctrlCat_general: 'General',
    ctrlColAccion: 'Action', ctrlColPirueta: 'Stunt', ctrlColCombo: 'Input', ctrlColDur: 'Time',
    ctrlPirNota: 'L or W A S D: left hand · R or the arrows: right hand · brake: left SHIFT + ↑ (or G), on a gamepad L2 + right stick ▲',
    ctrlPirNotaReg: 'L or W A S D: left hand · R or the arrows: right hand (with the mouse, Q E) · brake: Z, on a gamepad L3', ctrlPirNotaNue: 'L or W A S D: left hand · R or the arrows: right hand (with the mouse, Q E) · brake: Z, on a gamepad □ / X',
    ctrlHintPir: '◄ ►  Category     ·     ▲ ▼  Scroll  (at the top: controller)     ·     ESC  Back', ctrlHintPirPad: '◄ ►  Category     ·     ▲ ▼  Scroll  (at the top: controller)     ·     ◯  Back',
    ctrlEspejo: 'or mirrored', ritCualquiera: 'either hand', ritMirar: 'hold the look', ritMirarSuelta: 'hold and let go', ritJuntas: 'press together',
    ritRapidos: '{n} quick taps', ritToque: 'one tap',
    mandoConf_nueva: 'Layout 1', mandoConf_clasica: 'Layout 2', optMandoConf: 'Gamepad layout', optdMandoConf: '1: ✕ and R2 fire, R3 picks the weapon. 2: ✕ and L1 fire, R3 is the throttle. Build the custom one in Controls.', ctrlHintConf: '◄ ►  See another     ·     ENTER  Use this one     ·     ▲  Back to the categories', ctrlHintConfPad: '◄ ►  See another     ·     ✕  Use this one     ·     ▲  Back to the categories', ctrlHintConfEnUso: '◄ ►  See another     ·     ▲  Back to the categories', ctrlHintConfEnUsoPad: '◄ ►  See another     ·     ▲  Back to the categories', ctrlHintDisp: '◄ ►  Category     ·     ▲  Pick controller     ·     ▼  Pick layout     ·     ESC  Back', ctrlHintDispPad: '◄ ►  Category     ·     ▲  Pick controller     ·     ▼  Pick layout     ·     ◯  Back',   // (24/12)
    mandoConf_mia: 'Custom', mioTitulo: 'Custom gamepad', mioBot_guardar: 'SAVE', mioBot_cancelar: 'CANCEL', mioBot_reinicia: 'RESTORE ORIGINALS', mioGuardada: 'SAVED', mioSinGuardar: 'YOU HAVE UNSAVED CHANGES', mioFijo: 'fixed', mioBot_deshacer: 'UNDO', mioDeshizo: 'LAST CHANGE UNDONE', mioFaltan: 'NO BUTTON: {a}', mioFaltanIgual: 'ASSIGN ONE: YOU CANNOT SAVE WITHOUT IT', ctrlHintBot: '◄ ►  Choose     ·     ENTER  Accept     ·     ▲ / ESC  Back to the actions', ctrlHintBotPad: '◄ ►  Choose     ·     ✕  Accept     ·     ▲ / ◯  Back to the actions', ctrlHintConfMia: '◄ ►  See another     ·     ENTER  Customize     ·     ▲  Back to the categories', ctrlHintConfMiaPad: '◄ ►  See another     ·     ✕  Customize     ·     ▲  Back to the categories',
    ctrlHintMio: 'ARROWS  Pick the action     ·     ENTER  Change its button     ·     ESC  Exit', ctrlHintMioPad: '▲ ▼ ◄ ►  Pick the action     ·     ✕  Change its button     ·     ◯  Exit', ctrlHintGraba: 'Up to three buttons at once: it is set when you let go     ·     ESC  Leave it as it was', ctrlHintGrabaPad: 'Up to three buttons at once: it is set when you let go     ·     START  Leave it as it was',
    mioPaso1: 'PICK THE ACTION', mioPaso2: 'PRESS TO CHANGE IT', mioPaso3: 'PRESS YOUR BUTTON', mioHasta: 'ONE, OR UP TO THREE AT ONCE', mioListo: '{a}', mioArmar: 'Customize', mioConecta: 'CONNECT A GAMEPAD', mioIgual: 'LEFT AS IT WAS', mioReinicio: 'ORIGINALS ARE BACK. NOT SAVED YET', mioSinBoton: 'NO BUTTON', mioPaso: '{a} MOVED TO {b}', mioSin: '{a} HAS NO BUTTON NOW',
    tecTitulo: 'Custom keyboard', ctrlHintTec: 'ARROWS  Pick the action     ·     ENTER  Change its key     ·     ESC  Exit', ctrlHintTecPad: '▲ ▼ ◄ ►  Pick the action     ·     ✕  Change its key     ·     ◯  Exit', tecPaso3: 'PRESS YOUR KEY', tecHasta: 'JUST ONE', tecFija: 'THAT KEY IS FIXED: TRY ANOTHER', ctrlHintGrabaTec: 'Press the new key: if another action uses it, they swap     ·     ESC  Leave it as it was', ctrlHintGrabaTecPad: 'Press the new key: if another action uses it, they swap     ·     ◯  Leave it as it was',
    tec_Izq: 'Left', tec_Der: 'Right', tec_Gas: 'Climb', tec_Dive: 'Dive', tec_RolIzq: 'Roll left', tec_RolDer: 'Roll right', tec_Mant: 'Throttle up', tec_MantBaja: 'Throttle down', tec_Boost: 'Afterburner', tec_Brake: 'Airbrake', tec_Gun: 'Cannon', tec_Tanque: 'Pick tanks', tec_Bomba: 'Pick bomb', tec_Chapitas: 'Chaff', tec_Rasante: 'Hit rasante', tec_Tempo: 'Focus', tec_Radar: 'Radar', tec_Chancha: 'Hercules', tec_Cambio: 'Swap pilot', tec_Taller: 'To base', tec_TallerT: 'All to base',
    mio_Gun: 'Fire cannon', mio_Gun2: 'Fire cannon (2nd button)', mio_Rasante: 'Hit rasante', mio_MiraB: 'Aim secondary weapon', mio_Msl: 'Release secondary weapon', mio_Secund: 'Select secondary weapon', mio_Chapitas: 'Drop chaff', mio_Especial: 'Fire tertiary weapon', mio_Boost: 'Engage afterburner', mio_Tempo: 'Trigger focus', mio_Brake: 'Airbrake', mio_Mant: 'Throttle up / eject', mio_MantBaja: 'Throttle down', mio_EyectaPrep: 'Arm ejection', mio_Cambio: 'Swap pilot', mio_Chancha: 'Call Hercules',
    ctrlHint: '◄ ►  Category     ·     ▲  Pick controller     ·     ESC  Back', ctrlHintPad: '◄ ►  Category     ·     ▲  Pick controller     ·     ◯  Back', ctrlHintSw: '◄ ► / ENTER  Keyboard only, with mouse or gamepad     ·     ▼  Back to the list', ctrlHintSwPad: '◄ ► / ✕  Keyboard only, with mouse or gamepad     ·     ▼  Back to the list', ctrlSwCambia: '◄ ►  Switch', ctrlSwTeclado: 'Keyboard only', ctrlSwRaton: 'Keyboard + mouse', ctrlSwJoy: 'Gamepad', optCtrlVer: 'View',
    ctrlMenu: 'In menus',       ctrlMenuK: 'arrows · ENTER · ESC', ctrlMenuP: 'd-pad · ✕ · ◯',
    selKeys: '[ESC] Back      [ENTER] Select', selKeysPad: '◯ Back      ✕ Select',
    escFenix: 'FÉNIX SQUADRON',
    modeTutorial: 'Tutorial', modeTutorialDesc: 'The basics of flying',
    tutC_radarSube: 'CLIMB ABOVE THE RADAR LEVEL', tutC_radarBaja: 'DROP BACK BELOW THE RADAR LEVEL',
    avisoTutTitulo: 'You have not finished the tutorial', avisoTutTexto: 'Without the first three stages you will fly without the basics.', avisoTutFaltan: 'Stages left: {n}', avisoTutIr: 'Go to tutorial', avisoTutIgual: 'Play anyway',
    // (21/12) la traduccion es propuesta, sin OK del autor todavia
    juanBienvTexto: 'Rasante can feel somewhat complex at first. It\'s a game that tries to convey the complexities our Argentine pilots faced during the war, while keeping the emotion and adrenaline.\nFor the best experience, I recommend finishing the tutorial before playing any mode.\nRegards. Fly low.', juanBienvOk: 'Got it',
    avisoGuardaTitulo: 'Save the changes?', avisoGuardaTexto: 'You changed: {q}.', avisoGuardaSub: 'If you discard them, everything goes back to how it was.', avisoGuardaSi: 'Save', avisoGuardaNo: 'Discard', avisoGuardaPie: '◄ ►  Choose     ·     ENTER  Accept     ·     ESC  Keep editing', avisoGuardaPiePad: '◄ ►  Choose     ·     ✕  Accept     ·     ◯  Keep editing', optSinGuardar: 'Unsaved', confEnUso: 'In use', confPrevia: 'Preview', confUsar: 'Use this one', optTecConf: 'Keyboard layout', optTemaMenu: 'Music theme',   // (24/12)
    avisoResTitulo: 'Restore defaults?', avisoResTexto: 'Every option goes back to its factory value.', avisoResSub: 'The language stays.', avisoResSi: 'Restore', avisoResNo: 'Cancel',
    optRestaurar: 'Restore defaults', optRestaurarGo: 'Restore', optdRestaurar: 'Puts every option back to its factory value.', optRestaurado: 'Options restored',
    avisoReiTitulo: 'Restart needed', avisoReiTexto: 'This display change applies when the game opens again.', avisoReiAhora: 'Restart now', avisoReiDespues: 'Later',
    avisoUpgTitulo: 'Mission restart needed', avisoUpgTexto: 'The Upgrade change applies when a mission starts.', avisoUpgSub: 'If you keep flying, it waits for the next one.', avisoUpgSi: 'Restart mission', avisoUpgNo: 'Keep flying',
    tutC_secTanque: 'PICK THE TANKS', tutC_secBomba: 'BACK TO THE BOMB', tutC_momentum: 'TRIGGER FOCUS', tutC_esquivaMom: 'DODGE {n} BALLOONS WITH FOCUS', tutC_perfecto: 'FLY UNDER 7.5 METERS FOR 4 SECONDS', tutC_esquiva: 'DODGE {n} BALLOONS', tutC_sosten: 'CHARGE THE HOLD', tutC_sal: 'CLIMB ABOVE 200 METERS', tutC_hielo: 'CLIMB ABOVE THE CLOUDS UNTIL THE THERMOMETER DROPS TO -1°', tutC_virar: 'TURN BOTH WAYS', tutC_relieve: 'FLY RASANTE 5 METERS OR LOWER ABOVE THE GROUND FOR {n} SECONDS', tutC_marca: 'MARK A POINT ON THE MAP', tutC_marcaBase: 'MARK THE COASTAL BASE ON THE MAP', tutC_baseIslas: 'DESTROY THE COASTAL BASE', tutC_deshiela: 'DONE! NOW DIVE DOWN TO THE SEA TO MELT THE ICE', tutC_aciertos: 'PRESS WHEN THE NEEDLE CROSSES THE YELLOW', tutC_activaRas: 'PRESS ON THE YELLOW', tutC_soltaRas: 'RELEASE IT: DIVE OR HOLD THE THROTTLE', tutC_chancha: 'CALL THE TANKER', tutC_chanchaEspera: 'WAIT FOR THE TANKER', tutC_chanchaCarga: 'GET INTO REFUELING POSITION AND HOLD STILL UNTIL THE TANK IS FULL',
    tutC_chafitas: 'DROP THE CHAFF', tutC_misFrente: 'DODGE {n} HEAD-ON SIDEWINDERS', tutC_misCola: 'BRAKE TO DODGE THE MISSILE', tutC_mortal: 'FLIP: BRAKE, CLIMB AND DIVE', tutP_frena: 'BRAKE', tutP_subi: 'CLIMB', tutP_baja: 'DIVE', tut_rompe: 'NOW! BRAKE!',
    tutC_verMandos: 'PAUSE: ALL THE CONTROLS', tutC_eyecta: 'EJECT', tutC_tonel: 'BARREL ROLL: 2 QUICK TAPS TO THE SAME SIDE', tutC_suelta: 'DROP THE BOMB ON THE SHIP', tutC_sueltaBase: 'DROP THE BOMB ON THE COASTAL BASE', tutC_hunde: 'HIT THE SHIP', tutC_escapa: 'GET OUT OF THE AREA, LOW OVER THE SEA',
    demoRasPerf: 'low, under the orange mark on the altimeter: 4 seconds and RASANTE kicks in', demoQueMisil: 'MISSILE', demoQueBomba: 'BOMB', demoAsiNo: 'NOT THIS', demoAsiSi: 'THIS', mapaQue: 'WHAT YOU CAN DO', mapaLegMover: 'Move the cursor', mapaLegPunto: 'Jump between places', mapaLegIr: 'Fast travel', mapaEnTierra: 'TAKE OFF FIRST', mapaLegMarca: 'Mark target', mapaLegBorra: 'Clear the mark', mapaLegVolver: 'Back', demoBomba1: 'HOLD THE SIGHT', demoBomba1n: 'Hold your altitude and keep the drop sight up until you are close enough. Do not let go of the sight.', demoBomba2: 'WAIT FOR GREEN', demoBomba2n: 'When the moment comes, a green mark shows on the sight: that is when you drop. Do not let go of the sight.', demoBombaClic: 'RELEASE', demoBombaMant: 'HOLD', bl_baja: 'DOWN', bl_subi: 'UP', bl_excelente: 'ON TARGET', bl_faltaRadar: 'LOCATE IT WITH THE RADAR', ctrlTallerUno: 'Send it to base', ctrlTallerPad: 'To base, the ones with faults', bl_der: 'RIGHT', bl_izq: 'LEFT', demoBomba3: 'DROP FAST', demoBomba3n: 'Drop without ever letting go of the sight.', demoRas1: 'PERFECT RASANTE', demoRas1n: 'Hold altitude under {m}\nmeters for {n} seconds\nto fill the bar.', demoRas2: 'HIT THE ZONE', demoRas2n: 'Press when it crosses\nthe yellow zone.', demoRas3: 'STACK CHARGES', demoRas3n: 'One hit = one charge.\nWith all, radar loses you\nand the cannon self-fires.', demoRas3ok: 'RASANTE!\nKeep dodging.', demoRasAzul: 'the blue', demoRasAguja: 'the needle', demoRasReloj: 'time left', demoRasAhora: 'NOW!', demoRasEspera: 'wait for the yellow…',
    semTitulo: 'BOMB RUN', semLejos: 'TOO FAR', semPrepara: 'GET READY', semSolta: 'DROP!', semTarde: 'TOO LATE', semSubi: 'CLIMB', semBaja: 'GO LOWER',
    mandoTituloPad: 'The gamepad', mandoTituloHotas: 'The HOTAS', hotasPalanca: 'Throttle', hotasRocker: 'Rocker', hotasStick: 'Stick', hotasGatillo: 'Trigger', hotasTwist: 'Twist', ctrlHatMira: 'Nudge the aim', mandoTituloKb: 'The keyboard', mandoNota: 'Pause > Controls', mandoR3: 'R3: DROP BOMB', mandoR3Freno: 'R3: BRAKE', mandoR3Gun: 'R3: FIRE  ·  WITH LB: BOMB', mandoL3Freno: 'L3: BRAKE  ·  R3+L3: RASANTE', mandoR3Gas: 'R3 + ▲ ▼: THROTTLE', mandoL3: 'L3: CANCEL RASANTE', mandoSinUso: 'Not used', mandoStick: 'Stick', mandoCruz: 'D-pad',
    tutC_pausa: 'CLOSE THE PAUSE TO GO ON', tutC_tren: 'LOWER THE GEAR', tutC_aterriza: 'TOUCH DOWN',
    tutC_rompe: 'POP {n} BALLOONS WITH THE CANNON', tutC_calienta: 'FIRE UNTIL THE CANNON JAMS, THEN LET IT COOL',
    tutC_moviles: 'POP OR DODGE {n} MOVING BALLOONS', tutC_despeja: 'POP OR DODGE {n} BALLOONS', tutC_harrier: 'SHOOT DOWN {n} HARRIERS',
    foco_temp: 'TEMPERATURE', foco_momentum: 'FOCUS',
    exoT_motor: 'MOTOR', exoT_busca: 'SEEKER', exoT_busca1: 'SEARCHING', exoT_fijo: 'TARGET LOCK', exoT_corrige: 'CORRECT', exoT_techo: 'RADAR', exoT_blanco: 'TO TARGET',   // the Exocet panel (render/tablero_exocet.js)
    foco_vel: 'SPEED', foco_horizonte: 'HORIZON', foco_alt: 'ALTITUDE', foco_gas: 'THROTTLE', foco_salud: 'HEALTH',
    foco_nafta: 'FUEL', foco_canon: 'CANNON', foco_rack: 'WEAPONS', foco_chancha: 'TANKER', foco_mach: 'MACH', foco_brujula: 'COMPASS', foco_radar: 'RADAR ZONE', foco_semaforo: 'BOMB RUN', foco_ruta: 'ROUTE', foco_seguir: 'FOLLOW',
    pauseMusica: 'Music', pausePista: 'Track',
    tutFinEtapa: 'STAGE COMPLETE!', tutFinTodo: 'TUTORIAL COMPLETE!', tutConsejos: 'TIPS', tutProxima: 'NEXT STAGE: {n} · {name}',
    tutSinGolpes: 'Not a single hit. The Turk has nothing to fix.', tutGolpes: 'Hits on the airframe: {n}',
    tutC_despega: 'THROTTLE +60% AND TAKE OFF', tutP_mas60: '+60%', tutP_despega: 'TAKE OFF', tutP_mas50: '+50%', tutP_turbo: 'HOLD THE AFTERBURNER', tutP_menos50: '-50%: RECHARGE', tutP_mas200: '+200 M', tkSinPista: 'OUT OF RUNWAY - BACK TO THE THRESHOLD',
    tutC_subi: 'CLIMB TO ABOUT {n} METERS', tutC_subeAgua: 'YOU\'RE SKIMMING THE WATER: CLIMB A LITTLE', tutC_baja: 'GO BELOW {n} METERS', tutC_rasante: 'RASANTE -5 M', tutC_bajaRas: 'DESCEND -{n} M', tutSegs: 'SECS', tutC_libre: 'FREE · PAUSE TO FINISH', pauseTerminar: 'End stage', dlgContinuar: 'PRESS ANY KEY TO CONTINUE', tutReencare: 'ANOTHER PASS', tutReencareSub: 'TAKE YOUR DISTANCE · FOCUS GIVES YOU TIME TO AIM',
    tutC_esquivar: 'SLIDE TO EACH SIDE, HELD', tutC_rolarIzq: 'ROLL LEFT AND HOLD', tutC_rolarDer: 'NOW ROLL RIGHT AND HOLD', tutC_pasa: 'GET PAST {n} WAVES', tutC_pasaMar: 'DODGE {n} WAVES OR BIRDS', tutC_volveRas: 'BACK TO RASANTE FLIGHT: 5 METERS OR LOWER', tutC_mantene: 'HOLD YOUR ALTITUDE', tutC_aleja: 'ESCAPE LOW: GET AWAY FROM THE RADAR',
    tutC_turbo: 'LIGHT THE AFTERBURNER', tutC_turboReg: 'POWER ABOVE 50% AND LIGHT THE AFTERBURNER', tutC_cargaTurbo: '-50%: RECHARGE', tutBien: 'GOOD', tutEtapaOk: 'STAGE COMPLETE',
    tutEtapa: 'Stage {n}', tutCerrada: 'Finish the previous stage to unlock it',
    modeCampaign: 'Story', modeSurvival: 'Survival', modeCycle: 'Death Cycle',
    modeCampaignDesc: 'Real missions and campaigns of the war', modeSurvivalDesc: 'Endless score until you die',
    modeCycleDesc: 'Random objectives, rising difficulty',
    modeArena: 'Sacred Minutes', modeArenaDesc: 'Random battles',
    menuBack: 'Back', menuBackDesc: 'Back to the main menu',
    modeQuick: 'Arcade', modeQuickDesc: 'Standalone runs, no story',
    quickTitle: 'Arcade',
    modeDev: 'DEV mode', modeDevDesc: 'Test bench, cutscenes, manoeuvres and single missions', devTitle: 'DEV mode',
    modePruebas: 'Test bench', modePruebasDesc: 'The catalogue of moments, no grinding to get there',
    pruebasTitle: 'Test bench  ·  Pick a moment',
    prBadge: 'Test',
    prSecMision: 'The whole mission', prSecClimax: 'The climaxes', prSecCola: 'The tail and the wingman', prSecDestr: 'Destruction',
    prSecAgua: 'Water and weather', prSecPoder: 'The powers', prSecHorno: 'The bake: Blender or Three.js', prSecHistoria: 'The story',
    prSecCallejon: 'The alley', prSecBuques: 'The ships', prSecViejas: 'Old ideas',
    modeCines: 'Cutscenes', modeCinesDesc: 'Play a single cutscene, no grinding to get there',
    modeManiobras: 'Maneuvers', modeManiobrasDesc: 'Every aerobatic move, in its three presentations',
    cinesTitle: 'Cutscenes  ·  Pick one',
    mvTitle: 'Maneuvers  ·  Pick one',
    mvVarsTitle: 'How do you want to see it',
    mvVarsBack: 'Back to the maneuver list',
    cinBadge: 'Cutscene',
    modeMisiones: "Mateo's notebook - missions", modeMisionesDesc: 'Fly a single mission, no campaign around it',
    modeSmallMusica: 'Small with music', modeSmallMusicaDesc: 'The small test with layered music following the intensity',
    misTitle: 'Missions  ·  Pick one and fly it alone',
    misClimaxNo: 'Corridor only',
    misLibreta: "Pichón's notebook  ·  {n}/{m} upgrades at this point of the campaign",
    misLibretaVacia: '(no upgrades: stock plane, classic barrel roll only)',
    misModoLbl: '[H]',
    misModo_juego: 'Mission',
    misModo_cine: 'Cutscenes',
    misModo_ambas: 'Cutscenes + Mission',
    misModo_radio: 'In-flight dialogue',
    optRadioUI: 'In-flight radio', optRadioToast: 'Toast (one line)', optRadioPanel: 'Panel (last 4)',
    optHudAuto: 'Panel', optHudFijo: 'Full', optHudPorDemanda: 'On demand',
    misRadioHud: 'LINE {n}/{m}  ·  AT {p}% OF THE MISSION  ·  KEY: NEXT  ·  ESC: EXIT',
    modePasada: 'Deadly Runs', modePasadaDesc: 'On the deck, pop up, release and out',
    modeHint: 'arrows: choose   ENTER / tap: confirm', modeHintPad: 'd-pad: choose   ✕: confirm',
    portLabel: 'Port', bargeDown: 'BARGE DESTROYED', reached: 'reached',
    continuePrompt: 'Continue',
    nextPrompt: 'Next', libroSaltar: 'Skip',
    backPrompt: 'Back',
    mom_title: 'M O M E N T U M', mom_hint: 'KEEP THE SIGHT ON THE ZONE AND FIRE [X]',
    mom_pass: 'PASS {n}/{m}', mom_clear: 'PASS COMPLETE!', mom_next: 'NEXT PASS >>',
    // ARENA: the flown 3D assault (three.js climax; without 3D the classic momentum runs)
    arena_hint: 'THROTTLE [W] · DIVE [S] · TURN [A]/[D] · BRAKE [G] · U-TURN [W][S][S] · POWER [3] · [X] FIRE · [Z] PAINT & RELEASE',
    arena_uturn: 'U-TURN', arena_sweet: 'TIGHT TURN', arena_reload: 'CLEAN PASS  ·  +1 BOMB',
    arena_pip_eq: 'BALANCED', arena_pip_mot: 'ENGINE', arena_pip_arm: 'WEAPONS',
    arena_open: '! EXPOSED !', arena_bubble: 'CLOSE-IN DEFENCE',
    arena_msl: '! MISSILE !',
    arena_low: '! SEA — PULL UP !',
    arena_sunk: 'SHIP OUT OF ACTION!', arena_squad: 'FLIGHT',
    arena_v1: 'COCKPIT', arena_v3: 'THIRD PERSON',
    avionBloqueado: 'Coming soon', avionNoDisponible: 'Not available',
    pulso_ya: 'NOW', pulso_soltar: 'RELEASE',
    pulso_ok: 'TARGET HIT',
    pulso_pasaste: 'YOU OVERSHOT', pulso_otra: 'COMING AROUND AGAIN',
    pulso_fallo_err: 'YOUR HAND SLIPPED', pulso_fallo_t: 'YOU RAN OUT OF TIME',
    optMach: 'Transonic', optMach_off: 'no', optMach_vapor: 'vapor only', optMach_todo: 'vapor + cone',
    pulso_pasadas: 'PASSES', pulso_flechas: 'ARROWS', pulso_cruceta: 'D-PAD', pulso_fallas: 'MISSES',
    pulso_ataque: 'ATTACK PULSE',
    pulso_fallo_fin: 'THE SHIP IS STILL THERE',
    exocet_errado: 'THE EXOCET VEERED OFF', exocet_lejos: 'EXOCET OUT OF RANGE', exocet_lejos_sub: '{km} km · RELEASED AT 55 km (30 MILES)',
    exocet_atiro: 'EXOCET IN RANGE', exocet_atiro_sub: 'LAUNCH WHENEVER YOU WANT',
    exo_aviso: 'HALCÓN 2: The Invincible is about to be in range. Get the Exocet ready.',
    exo_aviso_flota: 'HALCÓN 2: The fleet is about to be in range. Get the Exocet ready.',
    libro_r1_neptune: 'BASE: The Neptune gave the exact position. The fleet is in the blue zone.',
    exo_enrango: 'HALCÓN 2: In range! Launch the Exocet!',
    exo_apura: 'HALCÓN 2: Launch now, we are overshooting!',
    exo_zona: 'LAUNCH ZONE', exo_zona_sub: 'BOMB SIGHT AND RELEASE: LAUNCHES THE EXOCET',
    exo_titulo: 'EXOCET LAUNCH', exo_sub: 'SET THE SHIP COORDINATES TO LAUNCH IT',
    exo_item_distancia: 'RANGE', exo_item_rumbo: 'HEADING', exo_item_altura: 'ALTITUDE',
    exo_dist: 'SHIP AT {km} KM', exo_lejos: 'FAR: {n} STEPS', exo_medio: 'MID RANGE: {n} STEPS', exo_cerca: 'CLOSE: {n} STEPS',
    exo_sens_busc: 'SEEKER', exo_sens_iner: 'INERTIAL', exo_sens_alt: 'ALTIMETER', exo_sens_motor: 'MOTOR',
    exocet_sin_blanco: 'EXOCET: NO TARGET', exocet_sin_blanco_sub: 'NO SHIP LOCATED YET', exocet_ubica: 'SWITCH ON THE RADAR IN THE BLUE ZONE', exo_ubicado: 'TARGET LOCATED', exo_ubicado_sub: '{n} · CLEARED TO LAUNCH', exo_lista: 'SET', exo_listo: 'SET', exo_lanzar: 'LAUNCH', exo_prep: 'READY', exo_listos: 'SET', exo_ya: 'GO!', exo_espera: 'WAIT FOR HALCÓN 2',
    death_exocet_tarde: 'You flew past the launch zone without launching the Exocet',
    death_sin_contacto: 'You flew through every search area without finding the slick',
    death_sin_humo: 'You ran out of smoke flares with rafts still unmarked',
    que_sin_humo: 'Smoke flares are limited. Drop one inside the blue dome or with the rafts ahead: that always marks them.',
    que_sin_contacto: 'The radar sees farther the higher you fly: at wave height the horizon hides everything. In each area you have to climb and give the sweep time, even if the radar fails and you must wait for it to recharge.',
    hist_neptune: 'On 3 May, shortly after 9, Neptune 2-P-111 sighted an oil slick about 300 meters wide while flying under a 150-meter cloud ceiling. From there it flew an expanding square search until it found the rafts.',
    pulso_why: 'Your pass got away',
    pulso_s_limpio: 'NOT ONE MISTAKE', pulso_s_rapido: 'LIGHTNING HANDS', pulso_s_bravo: 'THE HARD ONE',
    pulso_c_t42: 'THE DESTROYER GOES DOWN BY THE STERN', pulso_c_t21: 'THE FRIGATE LISTS TO PORT',
    pulso_c_log: 'THE CARGO BURNS BOW TO STERN',
    pulso_c_cv: 'THE FLIGHT DECK BREAKS APART',
    res_pulso: 'THE PULSE', res_bombasExo: 'BOMBS ON TARGET',
    death_pulso: 'Your hand slipped, and the ship is still afloat',
    death_exocet_errado: 'The Exocet went astray',
    death_suelta: 'Out of passes, and the ship is still afloat',
    death_fallo_blanco: 'You missed the drop, and the ship is still afloat',
    death_seadart: 'A Sea Dart got you', death_seawolf: 'A Sea Wolf got you', death_seacat: 'A Sea Cat got you',
    que_seacat: 'The Sea Cat is slow and steered by hand by an operator: breaking to one side when you see it coming is enough to shake it.',
    hist_seacat: 'The Sea Cat was the most common missile in the British fleet. Subsonic and steered by hand by an operator who had to see the plane, Argentine pilots often dodged it flying low and fast.',
    que_seaslug: 'You crossed a diving Sea Slug: watch its shadow on the water, that is where it hits, and do not be under it when it comes down.',
    hist_seaslug: 'The Sea Slug was an anti-aircraft missile on County-class destroyers. Against low-flying aircraft it was of little use, and in the Malvinas it was fired at targets on land.',
    que_seadart: 'You climbed and the radar saw you: the Sea Dart punishes flying high. Down on the water it cannot find you.',
    que_seawolf: 'The Sea Wolf is not dodged by flying low: break hard to one side right before impact, slip in during its reload, or switch pilots so it chases the other plane.',
    hist_seadart: 'The Sea Dart had a weak point: two seconds after launch it stopped receiving the aircraft position and flew on alone. If you saw the launch (the smoke by day, the flash by night), you waited those two seconds, broke hard and fired chaff and flares to confuse it.',
    hist_seawolf: 'The Sea Wolf on British frigates was built for low targets. Its weak point was saturation: with several aircraft crossing, the system could get confused and fail to fire.',
    que_bomba_dormida: 'The bomb hit the hull but did not go off: you dropped it too close and the fuze had no time to arm.',
    que_bomba_corta: 'The bomb fell into the sea short of the ship: you dropped it too far out or too low.',
    que_bomba_larga: 'The bomb flew over the ship: you dropped it too close or too high.',
    que_bomba_costado: 'The bomb missed the hull: you were off to one side of the ship.',
    que_bomba_averiado: 'You hit it, but not enough to sink it, and there were no planes left for another pass.',
    que_bomba_nada: 'You flew over the ship without dropping the bomb, and there were no planes left for another pass.',
    que_pulso: 'The sequence broke before the drop, and the ship sailed on.',
    que_exocet_errado: 'The Exocet is not aimed: before release it is loaded with the range and bearing the radar marked. With bad data it flies straight, skimming the water, toward a point where there is nothing.',
    hist_exocet: 'The Super Étendards flew at wave height with their radar off, popped up for a few seconds so the Agave could mark the target, passed the data to the Exocet and released it 20 to 30 miles out. The missile flew alone, a few meters above the water, and only switched on its own radar at the end.',
    que_pasada: 'No pass sank it, and the flight ran out of planes.',
    que_mar: 'You touched the water. At that height there is no margin: a couple of meters too low and the sea takes you.',
    que_tierra: 'You flew into the ground: the terrain rose faster than the plane.',
    que_choque: 'You hit something in your path. Flying this low, any obstacle is deadly.',
    que_palos: 'You passed too low over the ship and took its masts with you.',
    que_estallido: 'You flew through a fresh blast. Let it go off first and it is only smoke: give it a moment.',
    que_aire: 'You collided with another aircraft.',
    que_misil: 'A missile got you: flying high left you in plain sight of the radars.',
    que_pintado: 'You climbed too high and the radar saw you: up there, there is nowhere to hide.',
    que_fuego: 'Anti-aircraft fire got you.',
    que_popa: 'You flew away in a straight line and the stern gunner found his aim.',
    que_45: 'You flew straight at the ship and the 4.5" gun bracketed you: the salvo walks along your course. Break between salvos, or strafe the turret.',
    que_caza: 'A Sea Harrier got on your tail and you could not shake it.',
    que_aden: 'The Harrier\'s cannon wore your health down. When it starts shooting, the missile is about to follow: get ready to maneuver.',
    que_sidewinder: 'The missile followed you until it hit. Next time, dodge it with a maneuver or with the afterburner, jinking side to side.',
    que_nafta: 'The tank ran dry before you made it back.',
    hist_bomba: 'In the Malvinas many bombs did not explode or did not hit squarely: the planes had no modern aiming systems and everything depended on the pilot\'s skill.',
    hist_bomba_dormida: 'Several Argentine bombs went through British ships without exploding: dropped so low, the fuze had no time to arm.',
    hist_bomba_mk17: 'Trivia: the 500 kg MK-17 bombs were British-made. Big and hard to place flying at wave height, many hit British ships and failed to go off, or went off later. The pilots called it "la Bombola".',
    hist_bomba_brp: 'Trivia: the BRP-250 bombs were Spanish-made. Smaller than the MK-17, their fuzes were rebuilt in two weeks, and from 25 May on nearly every Air Force bomb exploded.',
    hist_bomba_snakeye: 'Trivia: the Navy\'s MK-82 Snakeye opened fins when released and braked in the air: the plane got away before the blast, so it could be dropped lower.',
    bomba_ficha: 'SHIP BOMB: {n} · {kg} KG · {o}',
    hist_mar: 'Pilots flew less than 15 meters above the sea to stay off the fleet\'s radars. The smallest mistake was fatal.',
    hist_tierra: 'Over the islands they flew hugging the terrain, between hills and valleys, to hide from radars and missiles.',
    hist_choque: 'Flying on the deck meant passing meters from masts, antennas and cables at over 800 km per hour.',
    hist_palos: 'After the drop, pilots had to jump over the ship: masts and antennas were one more enemy.',
    hist_estallido: 'Flying that low, your own bomb was a danger: dropped too close, the plane could fly through its blast. That is why retarded bombs existed — they fell slower and gave you time to get away.',
    hist_misil: 'British destroyers carried the long-range Sea Dart missile: hugging the water was the way to escape its radar. Close to the fleet, though, the Sea Wolf and Sea Cat were waiting.',
    hist_fuego: 'Ships and troops ashore answered with guns, machine guns and shoulder-fired missiles. The sky over San Carlos was a wall of fire.',
    hist_popa: 'After the attack, pilots weaved as they escaped so as not to give the ship\'s gunners an easy target.',
    hist_45: 'The 4.5-inch gun of British frigates and destroyers also fired at aircraft: its salvos threw up columns of water in front of attackers coming in low.',
    hist_caza: 'Sea Harriers armed with the latest Sidewinder missiles were the greatest threat to Argentine aircraft.',
    hist_nafta: 'The bases were some 700 km away: every mission was flown at the edge of the fuel, and KC-130 Hercules tankers refueled in flight so the planes could get back.',
    hist_eyeccion: 'In the South Atlantic water, a few degrees above zero, an ejected pilot had minutes to be rescued.',
    death_popa: 'The stern guns got you: you showed them your belly',
    death_45: 'The 4.5" gun got you: you flew straight',
    cap_aviso: 'PUMA: Patrol ahead. Stay low, don\'t let them see us.', cap_vio: 'PUMA: They saw us. Harrier on our tail.',
    sena_ok: 'OK', sena_dano: 'DAMAGED', sena_fuga: 'LEAKING FUEL', sena_casa: 'HOME', sena_chancha: 'TO THE TANKER',
    senal_entendido: 'UNDERSTOOD', senal_panza: 'CHECK MY BELLY', senal_abajo: 'GO LOWER', senal_rompo: 'BREAKING THIS WAY', senal_alerta: 'ALERT!',
    death_palos: 'You clipped the ship\'s masts',
    death_estallido: 'You flew into the blast', death_onda: 'The blast wave brought you down',
    bl_hundido: 'SUNK!', bl_averiado: 'DAMAGED', bl_dormida: 'DIDN\'T ARM', bl_falla: 'DUD', bl_fallacaida: 'DUD', bl_tarde: 'LATE BLAST',
    bl_corta: 'SHORT', bl_larga: 'LONG', sq_teBajo: '{c}', bl_cerca: 'CLOSE!', bl_pasada: 'CLEARED!', bl_perdidos: 'POINTS LOST', exo_ciclo_sale: 'EXOCET AWAY!', itb_sale: 'EXOCET FROM SHORE!', neptune_ubico: 'THE NEPTUNE FOUND IT', bl_reencare: 'STILL AFLOAT · GO AROUND',
    ras_hielo: 'RASANTE FROZEN!', ras_erraste: 'MISSED', ras_apagado: 'FADED OUT', ras_juego: 'RASANTE · {s} S · {n} HITS', ras_cuenta: 'LOW PASS · {s} S · {n} NEAR MISSES', ras_cuenta_sub: 'BEST CHAIN ×{c}', ras_escudos: '+{n} SHIELDS',
    rot_rasante: 'RASANTE', rot_mom1: 'FOCUS', rot_mom2: 'MAXIMUM FOCUS', rot_momMax: 'MAX',
    rot_escapa: 'GET OUT!',
    rot_impacto: 'HIT!', rot_impactoExo: 'THE EXOCET HIT!', itb_radio: 'An Exocet missile has been launched from land.', rot_estallo: 'IT BLEW UP!', rot_noEstallo: 'IT DIDN\'T EXPLODE!', rot_atraveso: 'WENT RIGHT THROUGH', rot_noImpacto: 'NO HIT!', rot_alAgua: 'FELL INTO THE WATER', rot_enTierra: 'FELL ON LAND',
    rot_antes: 'YOU DROPPED IT TOO EARLY', rot_muyAntes: 'YOU DROPPED IT WAY TOO EARLY', rot_soltoTarde: 'YOU DROPPED IT TOO LATE', rot_ibasBajo: 'YOU WERE TOO LOW', rot_ibasAlto: 'YOU WERE TOO HIGH', rot_sinSoltar: 'YOU FLEW PAST WITHOUT DROPPING', rot_noSalio: 'NO RELEASE!', rot_sinMira: 'YOU HAVE TO HOLD THE SIGHT',
    rot_larga: 'WENT OVER IT', rot_corta: 'FELL SHORT', rot_costado: 'WENT WIDE', rot_masAlto: 'THE FUSE NEEDS MORE ALTITUDE',
    rot_subArde: 'THE SHIP IS ON FIRE', rot_subArdePaso: 'ON FIRE, AND THERE\'S A WAY THROUGH', rot_subArdeCiego: 'ON FIRE, BUT NO WAY THROUGH', rot_subFlotaPaso: 'DAMAGED, AND THERE\'S A WAY THROUGH', rot_subFlotaCiego: 'DAMAGED, BUT NO WAY THROUGH', rot_subFlota: 'DAMAGED, BUT STILL AFLOAT', rot_subTarde: 'LATE, BUT IT BLEW UP INSIDE', rot_subAtraveso: 'IT WENT THROUGH THE SHIP AND INTO THE SEA', rot_subPalo: 'IT BROKE THE MAST AND FELL INTO THE SEA', rot_subRadar: 'IT BROKE THE RADAR AND FELL INTO THE SEA', rot_subChimenea: 'IT BROKE THE FUNNEL AND FELL INTO THE SEA', rot_subGrua: 'IT BROKE THE CRANE AND FELL INTO THE SEA', rot_subCarga: 'IT BROKE A CONTAINER AND FELL INTO THE SEA', rot_subAdentro: 'IT\'S STUCK INSIDE THE SHIP', rot_subAltura: 'STUCK INSIDE: IT NEEDED MORE ALTITUDE', rot_subVacio: 'THE EMPTY TANK HIT THE TARGET',
    rot_subArdeE: 'THE TARGET IS ON FIRE', rot_subFlotaE: 'DAMAGED, BUT STILL STANDING', rot_subAdentroE: 'IT\'S STUCK IN THE TARGET', rot_subAlturaE: 'STUCK IN IT: IT NEEDED MORE ALTITUDE',
    rot_erraste: 'MISSED IT!', rot_fallaste: 'MISSED!', rot_proximo: 'NEXT TARGET', bl_trabada: 'BOMB JAMMED', bl_destrabada: 'BOMB FREED',
    bl_bloqueada: 'YOU NEED A BOMB FOR THE SHIP',
    arena_out: '! OUTSIDE THE COMBAT ZONE !', arena_auto: 'TURNING BACK TO TARGET',
    pasada_title: 'T H E   R U N',
    pasada_hint: 'THROTTLE [W] · DIVE [S] · TURN [A]/[D] · BRAKE [G] · [Z] RELEASE',
    pasada_run: 'RUN',
    pasada_band_dormida: 'TOO LOW', pasada_band_dulce: 'ARMED', pasada_band_alta: 'HIGH',
    pasada_dud: 'IT NEVER WOKE UP', pasada_sapito: 'SKIP HIT!',
    pasada_rearm: 'NEW STICK',
    pasada_miss: 'YOU MISSED', pasada_hit: 'HIT, NOT ENOUGH', pasada_dry: 'OUT OF FUEL',
    pasada_turn: '{c} IS UP',
    rot_toma: 'Takes command',
    optCambio: 'Pilot swap',
    pasada_tries: 'TRIES', pasada_fuel: 'FUEL',
    pasada_why: 'You dropped: one run, one aircraft',
    pasada_gate: 'GATE', pasada_reencare: 'R U N   I N   A G A I N', pasada_axis: 'ON THE AXIS!',
    pasada_turn_in: 'TURN IN', pasada_turn_now: 'T U R N   N O W',
    pasada_dart: 'MISSILE AWAY!', pasada_break: 'BREAK, {c}!', pasada_break_ok: 'YOU LOST IT',
    pasada_dart_radio: '{c}: ONE AWAY ON YOU, BREAK!',
    pasada_wave_in: '{c} GOING IN', pasada_wave_hit: '{c} HIT HER!',
    pasada_wave_miss: '{c} WENT LONG', pasada_wave_hurt: '{c} IS HIT, HEADING HOME',
    pasada_re_lat: 'YOU CAME BACK LOW', pasada_re_chan: 'YOU CAME BACK HIGH — MORE FUEL',
    pasada_cue: 'RELEASE IN', pasada_now: 'N O W', pasada_noline: 'NO LINE',
    pasada_ship: 'SHIP',
    mom_destroyed: '{z} DESTROYED',
    zone_aa: 'AA GUN', zone_radar: 'RADAR', zone_bridge: 'BRIDGE',
    zone_engine: 'ENGINE', zone_deposit: 'CARGO HOLD',
    // EL BANCO DEL PICHON (la pantalla si esta traducida; las tarjetas de mejora, no aun)
    upgTitle: "Pichón's workbench", upgTitleLib: "Pichón's notebook",
    cargaTitle: 'The hangar', cargaSub: 'What do we hang today',
    cargaKm: '{km} km of range', cargaBomba1: '1 bomb', cargaBombas: '{n} bombs', cargaVel: 'Speed {v}',
    cargaDesc_tanques_bomba: 'You get there and back on your own. One single shot at the target.',
    cargaDesc_tres_bombas: 'Three shots at the target. Without the tanker, you do not come back.',
    cargaDesc_bomba: 'Light and fast. Not enough fuel for distant targets.', cargaDesc_bomba_ala_centro: 'Two shots and still light. No tanks: the target has to be close.',
    cargaSinChancha: 'The tanker does not come south on this one',
    upgRitual: '"That cannot be done."  ...  "Show me."',
    upgRitualLib: '"...All right, kid. Show me."',
    falla_avion: 'FAULTY AIRCRAFT', falla_esquirla: 'SHRAPNEL!', falla_bomba: 'THE BOMB WON\'T RELEASE',
    falla_bomba_total: 'THE BOMBS WON\'T RELEASE', ch_sondaRota: 'YOUR PROBE IS BROKEN: YOU CAN\'T REFUEL.',
    base_ultimo: 'LAST AIRCRAFT: IT CAN\'T GO BACK TO BASE',
    base_despegue: 'FLIGHT WITH FAULTS', falla_reloj: 'FAULT', sq_conFallas: 'FAULTY', sq_enReparacion: 'UNDER REPAIR', sq_enCola: 'QUEUED',
    base_todos: '{n} FAULTY AIRCRAFT RETURN TO BASE', base_nadie: 'NO FAULTY AIRCRAFT', hud_reparar: 'Y  REPAIR THE {n} FAULTY', hud_reparar1: 'Y  REPAIR THE FAULTY ONE', hud_repararPad: '{b}  REPAIR THE {n} FAULTY', hud_repararPad1: '{b}  REPAIR THE FAULTY ONE', hud_oleadaNv: 'LV.', base_va: 'RETURNS TO BASE',
    base_va_sub: 'BACK, REPAIRED, IN {s} S', base_vuelve: 'REPAIRED AND READY',
    banco_titulo: 'Upgrades', banco_sub: 'Choose an upgrade to use until the end of the level',
    banco_rota: 'Not possible', banco_uso: 'One use',
    modeAlbum: 'Stickers', modeAlbumDesc: 'Learn about what you played',
    modeGracias: 'Thanks', modeGraciasDesc: 'To the people who made this game possible',
    gr_titulo: 'Thanks', gr_url: '@malvinasdiaxdia',
    gr_l1: 'Thanks to the people at @malvinasdiaxdia', gr_l2: 'Their excellent work motivated me a lot to make this game.',
    gr_l3: 'Go watch it. It\'s the best documentary about the Malvinas. By far.', gr_esp: 'Special thanks',
    gr_pie: '[ESC]  Back', gr_piePad: '◯  Back',
    rankDesc: 'The best Steam pilots', rankCRDesc: 'Your best winning bets. They do not go to Steam',
    modeStats: 'Stats', modeStatsDesc: 'Your flight data and the best Steam pilots',
    est_titulo: 'Stats', est_v_datos: 'My data', est_sub: 'Everything you flew, written down in your notebook',
    est_t_resumen: 'Summary', est_t_libro: 'Flight log', est_t_arcade: 'Arcade', est_t_aviones: 'Aircraft', est_t_records: 'Records and trivia',
    est_puntos: 'Total points', est_horas: 'Flight time', est_salidas: 'Sorties', est_cumplidas: 'Missions accomplished',
    est_libro: 'Flight log completed', est_estampitas: 'Stickers', est_logros: 'Achievements', est_tutorial: 'Tutorial',
    est_favorito: 'Most flown aircraft', est_desde: 'Logged since',
    est_c_mision: 'Mission', est_c_mejor: 'Best', est_c_tiempo: 'Best time', est_c_cumplida: 'Done',
    est_c_modo: 'Mode', est_c_larga: 'Longest', est_c_km: 'Km', est_c_salidas: 'Sorties', est_c_avion: 'Aircraft', est_c_tiempo_av: 'Time',
    est_aire: 'Aircraft shot down', est_tierra: 'Ground targets', est_harriers: 'Sea Harriers shot down', est_buques: 'Ships sunk',
    est_disparos: 'Shots fired', est_punteria: 'Accuracy', est_ras: 'Highest Rasante', est_nivel: 'Level {n}', est_roces: 'Close calls',
    est_esquives: 'Dodges', est_aterrizajes: 'Landings', est_perfectos: '{n} perfect', est_eyecciones: 'Ejections', est_km: 'Km flown',
    est_vacio: 'Nothing written down yet. Go fly.', est_muestra: 'Sample data',
    est_m_patria: 'For the Homeland', est_m_ciclo: 'Death Cycle', est_m_vientos: 'Skill · Both', est_m_vientos_pasa: 'Skill · Fly-through',
    est_m_vientos_tiro: 'Skill · Shooting', est_m_vientos_paz: 'Winds · Peace', est_m_contrarreloj: 'Time trial', est_m_islas: 'The Islands',
    rankTitulo: 'Leaderboard', rankTotal: 'Total', rankMision: 'By game', rankTodos: 'All', rankAvion: 'By aircraft',
    rankTotalDesc: 'All the points you scored, across every sortie',
    rankSinSteam: 'The leaderboard needs Steam running.', rankError: 'Could not load the leaderboard. Try again.',
    rankCargando: 'Loading…', rankVacio: 'Nobody here yet. Be the first!',
    albumTitulo: 'Malvinas stickers', albumCuenta: '{n} of {de} discovered', albumHint: 'Arrows · Browse     Q E · Section     ESC · Back', albumRotGuerra: 'In the war', albumRotFicha: 'The record', albumRotBuque: 'The ship', albumRotPaso: 'What happened', albumRotSalida: 'The sortie', albumRotContexto: 'The context', albumPieRecorrer: 'Browse', albumPieSeccion: 'Section', albumPieAmpliar: 'Zoom', albumPieCerrar: 'Close', albumPieVolver: 'Back', albumProx: 'Coming soon', albumProxTxt: 'This sortie cannot be flown yet', albumCat_temas: 'The war', albumCat_cartas: 'Cards', albumCat_aviones: 'Aircraft', albumCat_buques: 'Ships', albumCat_misiones: 'Missions', albumCat_fauna: 'Fauna', chDondeArriba: 'UP {n} M', chDondeAbajo: 'DOWN {n} M', chDondeDer: 'RIGHT {n} M', chDondeIzq: 'LEFT {n} M', chDondeDist: '{n} M AWAY', albumRotJuego: 'In the game', albumRotIslas: 'On the islands', albumBloqFauna: 'You have not seen it yet flying over the islands',
    albumBloqCarta: 'Pick this card at the upgrade bank to reveal it', albumBloqTema: 'You have not lived it in flight yet', albumBloqAvion: 'Complete a mission with this aircraft, or fly it for a while', albumBloqBuque: 'Sink it, or complete its flight-log sortie', albumBloqMision: 'Complete this flight-log sortie',
    albumNuevo: 'New sticker', albumNuevas: '{n} new', albumNueva: 'New',
    banco_que: 'What it does', banco_1982: 'In 1982', banco_aire: 'In the air', banco_leer: 'Down: read',
    banco_hint: '< >  Upgrades     ENTER  Choose', banco_hintPad: '◄ ►  Upgrades     ✕  Choose', banco_hint_rota: '< >  Upgrades     This one can\'t be chosen', banco_hint_rotaPad: '◄ ►  Upgrades     This one can\'t be chosen',
    banco_g_armas: 'Weapons', banco_g_defensa: 'Defence', banco_g_alcance: 'Support', banco_g_poderes: 'Powers',
    banco_g_piruetas: 'Manoeuvre', banco_g_taller: 'Workshop', banco_g_inteligencia: 'Intelligence',
    upgSub: 'Choose one upgrade', upgSub1: 'Your first upgrade', upgCombo: 'Combo:', upgTecla: 'Key:',

    // EL PODER RASANTE (tecla 6)
    rasOn: 'RASANTE', rasOff: 'RASANTE — OVER', rasReady: '! RASANTE READY — [5] !',
    rasante_call_1: 'Down on the water their radar cannot see you.',
    rasante_call_2: 'Get down, {n}, get down!',
    rasante_call_3: 'There he goes. Just as Pichon drew it.',
    rasLeccion: 'A stone does not sink if it goes fast and hugs the water.',
    ras_no_chancha: 'The basket is up there. Let go of the deck first.',
    ras_no_cita: 'Not now, {n}: you are still plugged in.',
    upgHint1: 'ENTER / tap: write it in the notebook', upgHint1Pad: '✕: write it in the notebook',
    // Fin de mision. Los textos LARGOS del guion (storyM*/epiM*/briefM*) no estan traducidos
    // todavia: T() cae solo al español, asi que el juego funciona igual (campaña es-only por ahora).
    mom_turn: '! 180 TURN !', mom_pass_n: 'ATTEMPT {n}',
    hud_mission: 'MISSION {n}/{m}',
    res_title: 'MISSION COMPLETE', res_salvo: 'HOME SAFE', res_fin: 'MISSION FINISHED', res_total: 'TOTAL', res_rank: 'RATING:',
    res_flight: 'FLIGHT SCORE', res_kills: 'TARGETS', res_acc: 'ACCURACY', res_ras: 'LOW-PASS STREAK',
    rank_cadete: 'CADET', rank_piloto: 'PILOT', rank_as: 'ACE', rank_halcon: 'HAWK OF THE ATLANTIC',
    brief_title: 'MISSION ORDER', brief_goal: 'OBJECTIVE:', brief_go: 'ANY KEY  to take off',
    // BRIEFINGS (the short card of each mission — used by CICLO DE MUERTE)
    briefM1: 'Familiarization flight over open sea. Hug the water and their radar can\'t see you: you come home with salt on your wings.',
    briefM2: 'First real sortie against the fleet. They have the machines; we have the hands. Low-level or nothing.',
    briefM3: 'Coastal reconnaissance patrol. No pressure and no ship: the sortie is for testing in the air what Pichón did to the aircraft.',
    briefM4: 'The Task Force is sailing east of the islands. A Type 42 destroyer covers the fleet\'s radar screen. Fly low: its radar can\'t tell a target hugging the water.',
    briefM5: 'The British have landed at San Carlos. The frigates cover the beachhead from the strait. The corridor is narrow and bristling with flak.',
    briefM6: 'Second day over San Carlos. The strait has already earned the nickname Bomb Alley. The frigate escorts the anchorage.',
    briefM7: 'A Type 42 offers itself as bait northwest of the strait to draw aircraft away from the landing. It took the hook backwards: today the bait is you.',
    briefM8: 'A container ship is bringing heavy helicopters for the British advance. Without those helicopters, the infantry walks.',
    briefM9: 'The heart of the British landing: the most heavily defended zone of the war. Cross the wall of fire and come back to tell it.',
    briefM10: 'Armed reconnaissance over the islands with the weather closed in. No ship, no targets: the enemy is the weather, the fog and the fuel. The Chancha won\'t come any further south.',
    briefM11: 'A logistics ship anchored at Bahía Agradable, loaded with troops waiting to go ashore. It is out in the open with no air cover.',
    briefM12: 'Same afternoon, second sortie over Fitzroy. The second landing ship is waiting its turn.',
    briefM13: 'At night the frigates pound the hills around Puerto Argentino. The escort giving naval gunfire has to be silenced.',
    briefM14: 'Mission denied by command. No callsign, no tanker, no margin. The ship is shelling the hills. We fly anyway.',

    homage: 'In tribute to the veterans and fallen of the Malvinas',
    dead: 'SHOT DOWN', dead_pulso: 'YOU LOST', scoreLabel: 'SCORE  {n}',
    newRecord: 'NEW RECORD', bestDead: 'BEST  {n}',
    retryPrompt: 'Press anything to try again',
    retryAsk: 'Try again?', retrySi: 'Yes', retryNo: 'No',
    notaHist: 'HISTORICAL NOTE',
    cons_ras: 'The lower you fly, the more you score. Under 5 meters, every second is worth ten times as much as above 16!',
    cons_poderesPatria: 'The tanker, focus and chaff all cost points. If you don\'t have enough, they won\'t work!',
    cons_poderesCiclo: 'Focus and chaff cost points. If you don\'t have enough, they won\'t work!',
    cons_pasada: 'You only bank the points from an attack once you fly past the ship alive. Go down first and you lose them!',
    cons_harrier: 'With a Harrier on your tail, pull a stunt that slows you down, like the cobra or the skid. It flies right past you!',
    cons_eyeccion: 'If you can\'t save the plane, eject: you get points for it. Even after a crash, while it\'s still sliding!',
    cons_turbo: 'If a missile is coming at you, hit the afterburner all at once. It often loses you!',
    cons_base: 'If something breaks, send the plane back to base and it returns fixed, pal. But the last one can\'t leave.',
    cons_alarma: 'If the alarm goes off, get under the radar line and stay there. The faster you go, the sooner it stops, kid.',
    cons_chancha: 'If you want the tanker to come, watch the speedometer, pal: get below 460. Any faster and she can\'t keep up.',
    hist_volvian: 'It was very common for faults to show up after takeoff, forcing them to turn back. Problems with refueling, or some other general fault, sent them back to the mainland. Sometimes it cut the flight down to half.',
    libroVolver: 'Press anything to go back to the logbook',
    retryPulso: 'PRESS ANY KEY TO RESTART',
    menuPrompt: '[ESC] Back to menu',
    anyKeyMenu: 'ANY KEY  for the menu',
    // La cita va TRADUCIDA en ingles, no en español con subtitulo: es el cierre del juego y tiene
    // que leerse de una. El original en castellano queda en la version es.
    kitSuperv: 'SURVIVAL KIT', kitSupervSub: 'He was rescued: back to the flight',
    camArriba: 'TOP VIEW', camAtras: 'CHASE VIEW',
    bancoNoLleva: 'Your plane cannot carry it',
    rotHs: ' HRS', islasAtras: 'BEHIND ', hudVel: 'SPD ',
    fallaNo: 'OUT OF', fallaFunciona: 'ORDER',
    fenixSub: 'The wave went after the Learjet',
    glO: 'or', glOacc: 'or', glY: 'and',
    pista_bam: 'MALVINAS MILITARY AIR BASE', pista_worn: 'WORN', pista_dirt: 'DIRT', pista_field: 'GRASS', pista_apron: 'ASPHALT',
    htmlPlayer: 'Music player', htmlPlayerTit: 'Change track: ◄ ► · keys 1 (back) / 2 (next) · gamepad L3 / R3',
    htmlPrev: 'Previous track', htmlNext: 'Next track', htmlSnd: 'Mute or unmute sound', htmlSndTit: 'Sound',
    quoteIorio: '"Over there there are people as good as here... it is just that they do not let us know each other."',
    quoteIorioBy: '— RICARDO IORIO',
    facts: [
      "A-4 Skyhawks attacked under 15 meters above the sea to evade the fleet's radar.",
      "San Carlos Strait was nicknamed 'Bomb Alley' by the British themselves.",
      "Many Argentine bombs hit without exploding: dropped so low, the fuze could not arm in time.",
      "KC-130 Hercules refueled the fighters in flight: without them, many would not return to the mainland.",
      "On 1 May 1982 the Argentine air arm faced the British fleet in its baptism of fire.",
      "Every mission flew at the fuel limit: minutes over the target, 700 km from base."
    ],
  },
};

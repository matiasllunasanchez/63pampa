# Caras base en pixel art — referencias para las caras futuras · 6/12/2026

Todas con el estilo propio de Retro Diffusion **`user__rasante_retratos_cf978039`** (RD Pro, US$0,18 por
imagen), a 216×216 y reducidas a 108 con Lanczos. El estilo ya agrega cabeza y hombros, tres cuartos, luz
de la izquierda, cómic arcade de los 90 y fondo gris: el prompt describe solo al personaje.

Para una cara nueva (un gesto): el mismo prompt del personaje + el gesto, y su `<personaje>_base_216.png`
como `reference_images` si hace falta fijar la identidad.

Estado: **propuestas** hasta que el autor apruebe cada una (las de Pichón, Turco y Tero ya tienen OK al
estilo, no a la cara final).

| Personaje | Archivo | Origen | Prompt |
|---|---|---|---|
| Pichón | `pichon_base.png` | `estilo/pichon_e1a` | an 18 year old Argentine air force pilot, youngest of the squad but a young adult, not a child: defined jaw, Adam's apple, slim; round-ish young face with freckles across nose and cheeks, messy black hair with a fringe, light tan skin, natural-size dark eyes, eyebrows raised at the inner ends, a shy guilty half-smile as if apologizing; olive flight suit with brown leather harness straps |
| Turco | `turco_base.png` | `estilo/turco_e1b` | a veteran Argentine air force ground mechanic of Middle Eastern descent, about 55, warm and gruff like a grumpy uncle, sipping mate from a gourd with a metal straw, one bushy black eyebrow raised, knowing look; big wide hooked nose, large lively dark eyes, wide thick white mustache and short white chin beard, big ears, grey hair at the sides, worn khaki cap with aviator goggles on it, weathered medium tan-brown skin, grease-stained blue-grey overalls, towel over one shoulder |
| Tero | `tero_base.png` | `estilo/tero_e1a` | an Argentine air force pilot about 40, a good kind man who is worn out but still alert and warm: long thin face, high cheekbones, slightly hollow cheeks, faint lines beside the mouth, light shadows under the eyes, warm brown eyes with a steady attentive look, a small reassuring half-smile, straight thin nose, thin lips, long thin neck; dark brown hair combed back with a streak of grey at the temples, warm morocho criollo brown skin; olive flight suit with chest harness and a small Argentine flag patch on the sleeve. Gentle and approachable, not severe, not menacing, not sad |
| Puma | `puma_base.png` | `estilo/puma_e1b` | a calm Argentine air force squadron leader in his fifties, the authority that does not need to move: broad square face, straight strong jaw, weathered fair skin, thick silver-grey hair combed back, heavy-lidded half-closed eyes with a calm knowing look, a thick grey walrus mustache, straight normal nose, nothing on his head; brown leather flight jacket over an olive shirt. Steady, quietly in command, faint dry smile under the mustache |
| Gitano | `gitano_base.png` | `estilo/gitano_e1a` | a cheerful Argentine air force pilot in his thirties whose neutral face is a smile: very curly voluminous black hair piled high, tanned olive skin, high cheekbones, big dark eyes full of mischief, straight wide nose, a huge toothy grin; closed olive flight suit with two round patches, holding a mate gourd near his chest as if offering it. Loud, warm, full of life |
| Vasco | `vasco_base.png` | `estilo/vasco_e1a` | a dangerous, still Argentine air force pilot who looks like a former mobster or a vampire, quietly menacing: the palest skin of the squad, long angular face, a very strong square jaw, jet-black hair slicked straight back with no grey, a big nose, thin mouth in a straight line, a fixed cold stare; olive flight suit zipped up to the chin, a large silver crucifix on a red cord at his chest |
| Mateo | `mateo_base.png` | `estilo/mateo_e1a` | a young Argentine soldier about 19, the smallest of the group, earnest and observant: military shaved head, golden tanned skin, triangular face with a narrow jaw and pointed chin, thick straight black eyebrows, big dark brown eyes; olive parka with a light fur-lined hood down on his shoulders, leather webbing straps, a blue ballpoint pen clipped in the chest pocket |
| Colorado | `colorado_base.png` | `estilo/colorado_e1a` | a big-hearted young Argentine soldier, the one who always shares his food: very white skin with an intense red flush on the cheeks and nose, reddish freckles, almost invisible blond eyebrows, light blue eyes, a huge grin showing all his teeth with dimples, round wide face; black wool watch cap, olive field jacket with leather webbing straps |
| Chancha | `chancha_base.png` | `estilo/chancha_e1a` | a big, jolly Argentine air force transport pilot in his late forties who flies a heavy four-engine tanker, nicknamed for his size: a chubby round face with a double chin, rosy red cheeks, fair skin, a round bulbous nose, small kind dark eyes, dark hair slicked back and receding at the temples, a warm satisfied closed-mouth smile; olive flight jacket over a dark grey t-shirt. Good-natured, calm, reliable |

La Chancha no figura en `RETRATOS_CANON.md`: su descripción sale de su cara actual (`assets/portraits/chancha_sonrisa.png`).

## Cóndor, Norma y los 16 pilotos de avión (6/12)

Una cara cada uno, con el mismo estilo. Origen: `estilo/<nombre>_e1a`. Los prompts salen de la parte
INTENT + CHARACTER de `docs/historia/chats_hojas/<carpeta>/MSG_01_base*.txt`, sin las instrucciones de
tira ni nombres de juegos. A los de reactor se les suma: *wearing a white 1970s jet pilot flight helmet
with the dark visor raised into the visor housing, the oxygen mask unclipped and hanging at one cheek with
its corrugated hose, eyes and eyebrows fully visible*. A los del Neptune y del Escuadrón Fénix: *wearing a
1970s aviation headset with padded ear cups on a headband and a boom microphone in front of the mouth, no
helmet*.

| Personaje | Archivo | Avión / carpeta | Notas |
|---|---|---|---|
| Cóndor | `condor_base.png` | `02_CONDOR` | |
| Norma | `norma_base.png` | `11_NORMA` | El primer prompt (con «1982», «nothing military») lo rechazó el filtro de RD; pasó con: *a kind Argentine housewife of about 48 in her kitchen, gentle and patient, waiting for a letter: soft square face, dark hair with some grey pulled back in a bun, warm brown eyes with laugh lines, a small mouth, a soft hopeful look; a flowered apron over a plain dress* |
| El Criollo | `criollo_base.png` | A-4B · `12_A4B_EL_CRIOLLO` | |
| El Pelado | `pelado_base.png` | Dagger · `13_DAGGER_EL_PELADO` | casco con bandera; la nariz de boxeador no salió aplastada |
| El Fino | `fino_base.png` | Super Étendard · `14_SUPERE_EL_FINO` | |
| El Gringo | `gringo_base.png` | A-4Q · `15_A4Q_EL_GRINGO` | casco con bandera |
| El Norteño | `norteno_base.png` | Mirage 5P · `16_MIRAGE_EL_NORTENO` | |
| El Pibe | `pibe_base.png` | Pampa · `17_PAMPA_EL_PIBE` | casco con bandera |
| El del Barro | `delbarro_base.png` | Pucará · `18_PUCARA_EL_DEL_BARRO` | |
| El Tano | `tano_base.png` | MB-339 · `19_MB339_EL_TANO` | |
| El Viejo | `viejo_base.png` | Neptune · `20_NEPTUNE_EL_VIEJO` | |
| El Mayordomo | `mayordomo_base.png` | Learjet · `21_LEARJET_EL_MAYORDOMO` | |
| El Ejecutivo | `ejecutivo_base.png` | Citation · `22_CITATION_EL_EJECUTIVO` | |
| El Comandante | `comandante_base.png` | Merlin · `23_MERLIN_EL_COMANDANTE` | |
| El Estanciero | `estanciero_base.png` | MU-2 · `24_MU2_EL_ESTANCIERO` | |
| El Instructor | `instructor_base.png` | Aerostar · `25_AEROSTAR_EL_INSTRUCTOR` | |
| El Canoso | `canoso_base.png` | Turbo Commander · `26_COMMANDER_EL_CANOSO` | |
| El de la Fábrica | `fabrica_base.png` | Guaraní II · `27_GUARANI_EL_DE_LA_FABRICA` | |

## Juan, el que dibuja el mapa (18/12/2026)

`juan_base.png` (108), instalado como `assets/portraits/juan.png`. Inventor mecánico, de hoy; cuenta las notas históricas y el comienzo de cada misión (docs/historia/PRESENTADOR_LIBRO_DE_VUELO.md). Hecho a partir de fotos que pasó el autor, descriptas con palabras: las fotos no se subieron.
Cara: `tools/lotes/retrato_nuevo.json` (versión a). Ropa: `retrato_inventor.json` (A, delantal de cuero) y
`retrato_inventor2.json` (un solo lápiz, sin antiparras). El autor eligió la A.

**Gestos de Juan (18/12/2026):** 16, editando `juan_base.png` (`tools/lotes/juan_gestos.json`), con el fondo emparejado en
local (`tools/retratos_fondo_liso.py`). Instalados como `assets/portraits/juan_<gesto>.png`: hablando, sonrisa, risa,
pensativo, serio, triste, emocionado, sorpresa, duda, preocupado, orgulloso, guino, idea, senala, dibuja, mate.
Crudos en `juan/`, finales en `juan/final/`. Hoja: `hoja_juan_gestos.png`. Cuota del plan: 13 % → 9 %.

**Juan con una miniatura en la mano: PROBADO Y DESCARTADO (18-19/12/2026).** El autor las pidió, las pidió más chicas y
después: "se ve raro, volvamos al lápiz". No están en el juego. Quedan `tools/juan_miniaturas.py`, `juan/mano_palma.png` y
`hoja_juan_miniaturas.png` por si se retoma.

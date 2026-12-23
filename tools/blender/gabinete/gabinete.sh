#!/bin/bash
# EL GABINETE DEL ARRANQUE (22/12/2026): rehace assets/ui/gabinete.png, el pixel art de 880x520 que muestra src/render/fichin.js.
#   bash tools/blender/gabinete/gabinete.sh <carpeta de trabajo>     deja gab_sin.png ahi; copiarlo a mano sobre assets/ui/gabinete.png
# geo.py (Blender) da la forma y la luz, un rayo por pixel; pintar.py hace el dibujo; stickers.py pega lo del juego (logo, aviones,
# estampitas, escudos, la bandera y las Malvinas). La variante con manos y ficha (manos.py, letras.py, sin el `sin`) quedo de prueba.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; A="$AQUI/../../../assets"; mkdir -p "$1/st"; cd "$1"
BL=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; PY=${BLENDER_PY:-$(ls /Applications/Blender.app/Contents/Resources/*/python/bin/python3.* | head -1)}
: > st/lista.csv
arte() { [ "$2" = logo ] && { sips -s format png -Z 1200 "$1" --out st/logo.png >/dev/null; set -- st/logo.png logo; }
  ffmpeg -v error -y -i "$1" -f rawvideo -pix_fmt rgba "st/$2.rgba"; echo "$2,$(ffprobe -v error -show_entries stream=width,height -of csv=p=0 "$1")" >> st/lista.csv; }
arte "$A/ui/logo_rasante.svg" logo; arte "$A/ui/malvinas.webp" malvinas
for e in faa armada fenix; do arte "$A/ui/escudo_$e.png" $e; done
for p in a4-skyhawk:a4 iai-dagger:dagger super-etendard:sue ia58-pucara:pucara; do arte "$A/planes/${p%%:*}/seleccion_grande.png" ${p##*:}; done
arte "$A/world/album/est_rasante.png" e_rasante; arte "$A/world/album/est_terreno.png" e_mapa; arte "$A/world/album/pinguino.png" pinguino
"$BL" --background --factory-startup --threads 2 --python "$AQUI/geo.py" -- g0.npz sin > geo.log 2>&1
"$PY" "$AQUI/pintar.py" sin

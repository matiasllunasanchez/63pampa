#!/bin/bash
# EL HOTAS DE CONTROLES (24/12/2026): rehace la plancha en <carpeta de trabajo>/hotas.png; copiarla a mano sobre assets/ui/hotas.png.
# Tambien los joysticks (mando_xbox_px.png, mando_ps_px.png) el teclado (teclado.png) y el mouse (raton_px.png -> assets/ui/raton.png).
#   PY=.venv-art/bin/python3 bash tools/blender/hotas/hotas.sh <carpeta de trabajo>
set -e
A="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$1"; BL=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
h() { "$BL" --background --factory-startup --python "$A/geo.py" -- "$@" > /dev/null; }
h "$1" p0 p1 p2 p3 p4 & h "$1" s00 s01 s02 s10 s11 & h "$1" s12 s20 s21 s22 & h "$1" r & wait
for q in xbox ps teclas0 teclas1 raton; do "$BL" --background --factory-startup --python "$A/mandos.py" -- "$1" $q > /dev/null & done; wait
"${PY:-python3}" "$A/pintar.py" "$1" "$1/hotas.png"
"${PY:-python3}" "$A/pintar_mandos.py" "$1"

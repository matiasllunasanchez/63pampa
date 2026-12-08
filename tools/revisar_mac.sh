#!/bin/bash
# REVISAR EL .app DE MAC ANTES DE SUBIRLO (revision de Steam, 8/12: "thoroughly test the app through Steam on a
# fresh macOS machine"). Mira lo que se puede ver sin abrir el juego: version, arquitecturas, firma, Gatekeeper
# y las librerias nativas de Steam. La prueba a mano esta en docs/publicacion/PRUEBA_MAC_LIMPIA.md.
#
#   bash tools/revisar_mac.sh                      (el depot de RASANTE)
#   bash tools/revisar_mac.sh ruta/a/RASANTE.app
cd "$(dirname "$0")/.." || exit 1
APP="${1:-steam/contenido_rasante/mac/RASANTE.app}"
[ -d "$APP" ] || { echo "No esta $APP — primero npm run steam:build:rasante"; exit 1; }
MAL=0
ok()  { echo "  ✓ $1"; }
mal() { echo "  ✗ $1"; MAL=1; }
ojo() { echo "  ! $1"; }

echo "Revisando $APP"
V_APP=$(/usr/libexec/PlistBuddy -c "Print CFBundleShortVersionString" "$APP/Contents/Info.plist" 2>/dev/null)
V_PKG=$(node -p "require('./package.json').version")
[ "$V_APP" = "$V_PKG" ] && ok "version $V_APP (igual a package.json)" || mal "el .app es $V_APP y package.json dice $V_PKG: falta rearmar el build"
echo "    macOS minimo: $(/usr/libexec/PlistBuddy -c "Print LSMinimumSystemVersion" "$APP/Contents/Info.plist" 2>/dev/null)"

ARCH=$(lipo -archs "$APP/Contents/MacOS/RASANTE")
[[ "$ARCH" == *x86_64* && "$ARCH" == *arm64* ]] && ok "universal ($ARCH): anda en Intel y en Apple Silicon" || mal "el ejecutable es solo $ARCH"

U="$APP/Contents/Resources/app.asar.unpacked/node_modules"
for f in steamworks.js/dist/osx/steamworksjs.darwin-arm64.node steamworks.js/dist/osx/steamworksjs.darwin-x64.node steamworks.js/dist/osx/libsteam_api.dylib koffi/build/koffi/darwin_arm64/koffi.node koffi/build/koffi/darwin_x64/koffi.node; do
  [ -f "$U/$f" ] && ok "$(basename "$f") ($(lipo -archs "$U/$f" 2>/dev/null))" || mal "falta $f (sin esto no hay Steam ni ranking en esa arquitectura)"
done

[ -z "$(find "$APP" -iname 'steam_appid.txt' | head -1)" ] && ok "sin steam_appid.txt adentro (Steam relanza el juego si se abre por fuera)" || mal "hay un steam_appid.txt dentro del .app: sacarlo"

FIRMA=$(codesign -dv "$APP" 2>&1)
if codesign --verify --deep --strict "$APP" 2>/dev/null; then
  echo "$FIRMA" | grep -q "TeamIdentifier=not set" && ojo "firmado ad-hoc (sin Developer ID de Apple)" || ok "firmado con Developer ID"
else
  ojo "el .app no tiene firma completa (solo los binarios, ad-hoc). Bajado por Steam suele abrir igual; bajado de internet, no"
fi
spctl -a "$APP" 2>/dev/null && ok "Gatekeeper lo acepta" || ojo "Gatekeeper lo rechazaria si el archivo viniera marcado de internet (sin notarizar)"
xattr "$APP" 2>/dev/null | grep -q quarantine && mal "el .app tiene la marca de cuarentena: limpiarla antes de subir (xattr -dr com.apple.quarantine)" || ok "sin marca de cuarentena"

echo "    tamaño: $(du -sh "$APP" | cut -f1)"
[ $MAL = 0 ] && echo "Listo: nada que impida subirlo. Sigue la prueba a mano (docs/publicacion/PRUEBA_MAC_LIMPIA.md)." || echo "Hay cosas para arreglar antes de subir (✗)."
exit $MAL

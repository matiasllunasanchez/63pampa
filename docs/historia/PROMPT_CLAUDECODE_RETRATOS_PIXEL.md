# Prompt para Claude Code — retratos en pixel art (Retro Diffusion) y aviones (Blender) · 6/12/2026

Antes de pegarlo, conectá Retro Diffusion en Claude Code (la clave NO va en el chat ni en el repo):

```
export RD_API_KEY="rdpk-…"        # o en el .env, que ya está en .gitignore
claude mcp add --transport http retrodiffusion https://mcp.retrodiffusion.ai/mcp \
  --header "Authorization: Bearer $RD_API_KEY" -s user
```

Abrí Claude Code en la carpeta del repo y pegá el bloque entero.

```
Vamos a rehacer TODOS los retratos de RASANTE en pixel art con Retro Diffusion (MCP
"retrodiffusion", ya conectado). Leé primero, en este orden:
1. docs/historia/PLAN_RETRATOS_PIXEL.md — el plan: 570 caras, 4 fases, presupuesto.
2. docs/historia/RETRATOS_CANON.md — los rasgos que identifican a cada personaje. Son ley.
3. docs/historia/PROMPTS_HOJAS_EMOCIONES.md y docs/historia/chats_hojas/*/00_ORDEN.md — la
   lista de emociones de cada personaje (las de Pichón y el Turco están en
   assets/source/retratos/tiras/).
4. tools/install_retratos.py — cómo se instalan hoy (108×108 en assets/portraits/).

=== REGLAS ===
- Hablame en castellano rioplatense, corto y decidido. Si hay que elegir, recomendá una opción.
- Ningún nombre ni apellido de persona real, en ningún archivo ni texto. Solo los apodos del juego.
- El estilo: dibujito animado argentino de los 70 llevado a pixel art (cabeza grande, nariz
  redonda grande, ojos blancos ovalados con pupila chica, contorno negro grueso, colores planos,
  tierno, no burlón). Se describe con PALABRAS: nunca nombres un dibujo, un estudio ni un personaje
  existente en un prompt, y ningún personaje nuestro puede parecerse a uno existente.
- Las caras actuales (Gemini) son la REFERENCIA DE IDENTIDAD: rasgos, pecas, bigotes, cascos.
  Se rehacen de cero en el estilo nuevo, pero la persona tiene que ser la misma.
- Una cara por imagen, no tiras. Tamaño final 108×108 (el del juego): generá a un tamaño que
  escale entero a 108 (54×54 ×2, o 108 nativo) y proponé cuál en la fase 1.
- PLATA: antes de cada tanda, estimate_inference_cost (gratis) y mostrame cuánto sale. Nada de
  tandas de más de 20 imágenes sin mi OK. Avisame el saldo al terminar cada tanda.
- Todo lo generado se guarda en assets/source/retratos/pixel/<PERSONAJE>/ con el nombre de la
  emoción (pichon_neutro.png…). Nada se instala en el juego hasta que yo lo apruebe.

=== FASE 1 — DEFINIR EL ESTILO (solo Pichón, con saldo suelto) ===
Pichón según RETRATOS_CANON: cara redonda de chico, pecas, flequillo negro, cejas caídas de
disculpa, ojos grandes, el más bajo, mono olivo con arnés, casco blanco en las manos.
- Tanda 1: 6 variantes del estilo (tamaño, grosor de contorno, paleta, cuánta caricatura), misma
  cara neutra. Armá una hoja comparativa (PNG con las 6 lado a lado, ampliadas sin suavizado) y
  mostrámela. Yo elijo; iteramos hasta que diga "este".
- Decidimos los fondos: gris liso, cabina, radio, hangar (los mismos que hoy).
=== FASE 2 — FIJAR EL ESTILO ===
- create_user_style con la imagen elegida. Anotá el id del estilo en PLAN_RETRATOS_PIXEL.md.
=== FASE 3 — UNA BASE POR PERSONAJE ===
- 25 personajes (los 8 de la campaña + Pichón, Turco, Chancha + los 16 pilotos de avión del
  índice de chats_hojas). Hasta 5 intentos cada uno, usando su cara actual como reference_images.
- Mostrame cada base (hoja comparativa base nueva / cara vieja). No sigas con un personaje sin mi OK.
=== FASE 4 — LAS CARAS ===
- De cada base aprobada salen sus emociones: create_inference con reference_images=[base] y el
  estilo fijado, o image_edit sobre la base. Primero 5 de prueba por personaje, después el resto.
- Cuando un personaje esté completo: hoja de contacto con todas sus caras para que yo apruebe.
- Recién ahí: instalar con tools/install_retratos.py (mismo tamaño y nombres que hoy; las viejas
  se guardan aparte) y mostrarme qué se reemplazó.

Al cerrar cada sesión, actualizá PLAN_RETRATOS_PIXEL.md: qué fase, qué personajes listos, saldo.

Empezá por la fase 1, tanda 1: mostrame el costo estimado antes de generar.
```

## Aparte: los aviones en Blender

Conector oficial de Blender (Blender Lab). Pide Blender 5.1+ y el complemento de
blender.org/lab/mcp-server; Blender abierto. En Claude Code no se instala con un clic: se registra
a mano el binario `blender-mcp` que deja Claude Desktop. Antes de cada sesión, **copia de los .blend**:
el código corre sin protecciones. Cuando esté, en otra sesión: *«Revisá el modelo del A-4B en
Blender contra el avión real: proporciones, deriva, tomas de aire, tren. Decime qué está mal antes
de tocar nada, y guardá una copia antes de cada cambio.»*

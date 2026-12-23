# Las hojas nuevas de los aviones (UPGRADE, 22/12/2026)

Hornean y arman `assets/planes/*/*_up.png`, los `_up_n.png` (el relieve, para la luz del clima) y los aviones de `assets/world/enemies/`.
Las lee `src/render/aviones_nuevos.js`, con las fichas de `src/render/aviones_hojas.js` (generado).

1. `../../../.venv-art/bin/python3 lote.py 3`: hornea y arma lo que falte (`lote.py 3 . --lista` cuenta; un filtro opcional: `lote.py 3 pampa`). Escribe en `../out/aviones`, o en `AVIONES_TRABAJO`.
2. `lote_enem.py`: arma los aviones enemigos. Sus cuadros sueltos se hornean aparte, con `hornear_hoja.py` y `LUZ=1`.
3. `boca3d.py`: mide dónde está la boca de la turbina en cada avión (`boca3d.json`).
4. `armar.py <raíz del juego>`: pasa todo a `assets/` y rehace `aviones_hojas.js`. **Pisa lo que haya y necesita TODAS las hojas en la carpeta de trabajo**: probarlo antes sobre una copia.

`puntas3d.json` y `raspitch.json` (las puntas de ala y la trompa levantada del poder RASANTE) son datos ya medidos.

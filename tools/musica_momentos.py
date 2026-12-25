#!/usr/bin/env python3
"""LA MUSICA POR MOMENTOS (24/12/2026, a prueba): junta los stems de una cancion en tres capas alineadas a su primer compas.
Que parte suena y cuanto de cada capa en cada momento de la mision lo dice src/data/musica_momentos.js.

  .venv-art/bin/python3 tools/musica_momentos.py <cancion> <carpeta de stems de Suno> <carpeta de salida>

PARA SUMAR OTRA CANCION: 1) medir su tempo y su primer compas (tools/musica_capas.py) y anotarlos en CANCIONES; 2) correr
esto; 3) copiar la entrada de otra en src/data/musica_momentos.js y cambiar `base`, `bpm`, `nivel` y los compases de
`regiones`. El juego no necesita mas cambios.

No reescribe nada: si un archivo ya existe en la salida, corta y avisa. Necesita numpy, scipy y ffmpeg.
"""
import os, subprocess, sys, tempfile
import numpy as np
import scipy.io.wavfile as wf

ANTES = 0.012   # se corta un pelo antes del golpe, para no comerle el ataque
CANCIONES = {
    # ULTIMA CHANCE 9: grilla medida con el bombo (24/12): 116,00 BPM, primer compas en 0,1487 s (error ~10 ms en toda la pista)
    'ultima_chance_3': {'offset': 0.1487},
}
# capa: (stems, mono). Tres y no una por stem: cada minuto estereo decodificado pesa ~22 MB
CAPAS = {
    'ritmo': (['2 Drums', '4 Guitar'], False),
    'cuerpo': (['3 Bass', '5 Keyboard', '8 Synth', '9 Other', '1 Backing Vocals'], False),
    'voz': (['0 Lead Vocals'], True),
}

def main(cancion, ent, sal):
    os.makedirs(sal, exist_ok=True)
    for capa, (stems, mono) in CAPAS.items():
        destino = os.path.join(sal, capa + '.ogg')
        if os.path.exists(destino):
            sys.exit('ya existe: ' + destino)
        x = 0
        for s in stems:
            sr, y = wf.read(os.path.join(ent, s + '.wav')); x = x + y.astype(np.float32) / 32768
        if mono:
            x = x.mean(1, keepdims=True)
        x = x[int(round((CANCIONES[cancion]['offset'] - ANTES) * sr)):]
        with tempfile.TemporaryDirectory() as d:
            w = os.path.join(d, 'x.wav'); wf.write(w, sr, x)
            subprocess.run(['ffmpeg', '-v', 'error', '-n', '-i', w, '-c:a', 'libopus', '-b:a', '96k' if mono else '160k', destino], check=True)
        print(capa, '%.2f s' % (len(x) / sr))

if __name__ == '__main__':
    if len(sys.argv) != 4 or sys.argv[1] not in CANCIONES:
        sys.exit(__doc__)
    main(*sys.argv[1:])

# EL HOTAS, EL DIBUJO: baja cada horneado de geo.py a 168 px (8 a 1) con una paleta corta y contorno oscuro, y arma la plancha.
#   pintar.py <carpeta de trabajo> <salida.png>
# La plancha, de 168 de alto: 5 mitades izquierdas (la palanca, de atras a adelante), 9 derechas (el stick: 3 de alto x 3 de ancho)
# (arriba de la fila ALTO, donde no llega la palanca, la mitad del stick empieza antes, en CAB: ahi se inclina la cabeza)
# y el recuadro con el otro lado de la palanca. render/mando.js la corta con las mismas medidas.
import sys, numpy as np
from PIL import Image
D, SAL = sys.argv[1:3]; N, CORTE, ALTO, CAB, REC = 168, 78, 40, 56, 92
from pixel import bajar
pixel = lambda n: bajar(f'{D}/{n}.png', N, N)
P = [pixel(f'p{i}') for i in range(5)]; S = [pixel(f's{j}{i}') for j in range(3) for i in range(3)]
d = (np.abs(P[2][:, CORTE:].astype(int) - S[4][:, CORTE:]).max(2) > 0).sum(); print('neutros distintos (px):', d)
LS = np.zeros((N, N), bool); LS[:, CORTE:] = True; LS[:ALTO, CAB:] = True        # lo que es del stick
for i, a in enumerate(P): print('palanca', i, 'invade el lado del stick:', ((np.abs(a.astype(int) - P[2]).max(2) > 0) & LS).sum())
for i, a in enumerate(S): print('stick', i, 'invade el lado de la palanca:', ((np.abs(a.astype(int) - S[4]).max(2) > 0) & ~LS).sum())
r = pixel('r'); ys, xs = np.nonzero(r[..., 3]); print('recuadro', xs.min(), ys.min(), xs.max(), ys.max())
# el recuadro va mas chico: se vuelve a bajar del horneado grande, no del dibujo
def recuadro():
    im = Image.open(f'{D}/r.png').convert('RGBA').resize((REC * 8, REC * 8), Image.BOX); im.save(f'{D}/r_chico.png'); return bajar(f'{D}/r_chico.png', REC, REC)
P = [np.where(LS[..., None], 0, a) for a in P]; S = [np.where(LS[..., None], a, 0) for a in S]
c = np.zeros((N, 5 * CORTE + 9 * (N - CAB) + REC, 4), np.uint8); x = 0
for a in P: c[:, x:x + CORTE] = a[:, :CORTE]; x += CORTE
for a in S: c[:, x:x + N - CAB] = a[:, CAB:]; x += N - CAB
rr = recuadro(); c[:REC, x:] = rr; Image.fromarray(c).save(SAL, optimize=True); print(SAL, c.shape, 'colores', len(np.unique(c.reshape(-1, 4), axis=0)))
if len(sys.argv) > 3:
    v = np.concatenate([P[i] + S[j] for i, j in ((2, 4), (4, 2), (0, 6))], 1); f = np.zeros((N, v.shape[1] + REC, 4), np.uint8); f[:, :v.shape[1]] = v; f[:REC, v.shape[1]:] = rr
    g = Image.new('RGBA', (f.shape[1], N), (20, 23, 29, 255)); g.alpha_composite(Image.fromarray(f)); g.resize((g.width * 3, g.height * 3), 0).save(sys.argv[3])

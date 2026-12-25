// LA ROPA DE MAR (24/12/2026): tiñe un cuadro ya leido de la infanteria —boina, chaqueta y pantalon— de capucha clara, camisa azul y pantalon marino. El fusil,
// las botas y la piel quedan. `S`: los pixeles RGBA de la celda, que se tocan en el lugar.
export function vesti(S, fw, fh) {
  let y0 = 0; busca: for (; y0 < fh; y0++) for (let i = 0; i < fw; i++) if (S[(y0 * fw + i) * 4 + 3] > 200) break busca;
  for (let j = y0; j < fh; j++) for (let i = 0; i < fw; i++) {
    const q = (j * fw + i) * 4; if (!S[q + 3]) continue; const r = S[q], g = S[q + 1], b = S[q + 2], l = r * 0.3 + g * 0.59 + b * 0.11;
    if (j < y0 + 27 && g > r + 5 && l < 60) { const f = Math.min(1.12, 0.62 + l / 90); S[q] = 214 * f; S[q + 1] = 210 * f; S[q + 2] = 194 * f; continue; }
    if (l < 33 || r > 113 && r - b > 34 && r - g > 15) continue;                       // el fusil y las botas; la piel
    const camisa = r > g + 5 || l > 68, f = l / (camisa ? 84 : 60); S[q] = Math.min(255, (camisa ? 96 : 36) * f); S[q + 1] = Math.min(255, (camisa ? 128 : 46) * f); S[q + 2] = Math.min(255, (camisa ? 164 : 74) * f);
  }
}

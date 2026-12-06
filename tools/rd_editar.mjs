// EDITAR RETRATOS CON RETRO DIFFUSION DESDE ARCHIVOS (6/12/2026). Manda la imagen leida del disco (sin
// transcribirla a mano) al image_edit de RD (RD Core, cobra cuota del plan) y guarda el resultado.
// La clave va en .env como RD_API_KEY=... (.env esta en .gitignore; nunca en el repo ni en el chat).
//
// Uso: node tools/rd_editar.mjs lote.json
//   lote.json = [{ "in": "ruta/entrada.png", "out": "ruta/salida.png", "prompt": "..." }, ...]
//   (rutas relativas a la raiz del repo; de a 2 en paralelo, un reintento por pedido; no pisa una salida que ya existe)
import fs from 'fs';
import path from 'path';

const RAIZ = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const env = Object.fromEntries(fs.readFileSync(path.join(RAIZ, '.env'), 'utf8').split('\n')
  .map(l => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map(m => [m[1], m[2].replace(/^["']|["']$/g, '')]));
const KEY = process.env.RD_API_KEY || env.RD_API_KEY;
if (!KEY) { console.error('Falta RD_API_KEY en .env'); process.exit(1); }
const URL_EDIT = 'https://api.retrodiffusion.ai/v2/edit/tools/image_edit';

async function editar(t) {
  const cuerpo = JSON.stringify({ input_image: fs.readFileSync(path.join(RAIZ, t.in)).toString('base64'), prompt: t.prompt });
  const r = await fetch(URL_EDIT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-RD-Token': KEY }, body: cuerpo });
  const txt = await r.text();
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + txt.slice(0, 200));
  const j = JSON.parse(txt);
  const url = (j.output_urls || [])[0];
  const buf = url ? Buffer.from(await (await fetch(url)).arrayBuffer())
    : (j.base64_images || [])[0] ? Buffer.from(j.base64_images[0], 'base64') : null;
  if (!buf) throw new Error('sin imagen: ' + txt.slice(0, 200));
  const out = path.join(RAIZ, t.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  return (j.billing || {}).plan_usage_left_pct;
}

const lote = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const cola = lote.filter(t => !fs.existsSync(path.join(RAIZ, t.out)));
let cuota = null, mal = 0, ok = 0;
async function trabajador() {
  while (cola.length) {
    const t = cola.shift();
    for (let i = 0; i < 2; i++) {
      try { cuota = await editar(t) ?? cuota; ok++; console.log('ok', t.out); break; }
      catch (e) { console.log(i ? 'FALLO' : 'reintento', t.out, String(e.message).slice(0, 160)); if (i) mal++; }
    }
  }
}
await Promise.all([trabajador(), trabajador()]);
console.log(`hechas ${ok} · fallidas ${mal} · cuota del plan: ${cuota ?? '?'} %`);

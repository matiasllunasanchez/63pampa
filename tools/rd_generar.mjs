// GENERAR IMAGENES CON RETRO DIFFUSION DESDE ARCHIVOS (13/12/2026). Hermano de tools/rd_editar.mjs: en vez de editar una
// imagen, genera una nueva (POST /v2/inferences) y le pasa como REFERENCIA retratos leidos del disco (sin transcribirlos).
// Primer uso: la pagina de historieta de prueba (docs/historia/HISTORIETA_PRUEBA.md).
// La clave va en .env como RD_API_KEY=... (.env esta en .gitignore; nunca en el repo ni en el chat).
//
// Uso: node tools/rd_generar.mjs lote.json
//   lote.json = [{ "out": "ruta/salida.png", "prompt": "...", "style": "rd_core__default", "w": 256, "h": 256,
//                  "refs": ["ruta/ref1.png", ...], "seed": 123, "input": "maqueta.png", "strength": 0.6 }, ...]
//   (rutas relativas a la raiz del repo; de a 2 en paralelo, un reintento por pedido; no pisa una salida que ya existe)
import fs from 'fs';
import path from 'path';

const RAIZ = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const env = Object.fromEntries(fs.readFileSync(path.join(RAIZ, '.env'), 'utf8').split('\n')
  .map(l => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map(m => [m[1], m[2].replace(/^["']|["']$/g, '')]));
const KEY = process.env.RD_API_KEY || env.RD_API_KEY;
if (!KEY) { console.error('Falta RD_API_KEY en .env'); process.exit(1); }
const URL_GEN = 'https://api.retrodiffusion.ai/v2/inferences';
const b64 = p => fs.readFileSync(path.join(RAIZ, p)).toString('base64');

async function esperar(id) {
  for (let i = 0; i < 120; i++) {
    await new Promise(r => setTimeout(r, 3000));
    const r = await fetch(URL_GEN + '/tasks/' + id, { headers: { 'X-RD-Token': KEY } });
    const j = await r.json().catch(() => ({}));
    if (j.output_urls || j.base64_images || (j.result && (j.result.output_urls || j.result.base64_images))) return j.result || j;
    if (/fail|error|cancel/i.test(j.status || '')) throw new Error('tarea ' + id + ': ' + JSON.stringify(j).slice(0, 300));
  }
  throw new Error('tarea ' + id + ' sin terminar');
}
// `node tools/rd_generar.mjs --tarea <id> salida.png`: baja una tarea ya pedida (sin volver a cobrar)
if (process.argv[2] === '--tarea') {
  const j = await esperar(process.argv[3]);
  const u = (j.output_urls || [])[0];
  fs.writeFileSync(path.join(RAIZ, process.argv[4]), u ? Buffer.from(await (await fetch(u)).arrayBuffer()) : Buffer.from(j.base64_images[0], 'base64'));
  console.log('ok', process.argv[4], JSON.stringify(j.billing || {}));
  process.exit(0);
}

async function generar(t) {
  const cuerpo = { prompt: t.prompt, prompt_style: t.style || 'rd_core__default', width: t.w, height: t.h, num_images: 1, upload_outputs: true };
  if (t.refs && t.refs.length) cuerpo.reference_images = t.refs.map(b64);
  if (t.seed != null) cuerpo.seed = t.seed;
  if (t.remove_bg) cuerpo.remove_bg = true;   // (19/12, las estampitas: el dibujo suelto, sin fondo)
  // (13/12) MAQUETA: una imagen de partida (los aviones del juego pegados sobre un fondo) que el modelo redibuja (img2img)
  if (t.input) cuerpo.input_image = b64(t.input);
  if (t.strength != null) cuerpo.strength = t.strength;
  const r = await fetch(URL_GEN, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-RD-Token': KEY }, body: JSON.stringify(cuerpo) });
  const txt = await r.text();
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + txt.slice(0, 300));
  let j = JSON.parse(txt);
  // (13/12) la generacion es ASINCRONA: contesta { status: 'accepted', task_id } y hay que preguntar hasta que termine
  if (j.task_id && !(j.output_urls || j.base64_images)) j = await esperar(j.task_id);
  const url = (j.output_urls || [])[0];
  const buf = url ? Buffer.from(await (await fetch(url)).arrayBuffer())
    : (j.base64_images || [])[0] ? Buffer.from(j.base64_images[0], 'base64') : null;
  if (!buf) throw new Error('sin imagen: ' + txt.slice(0, 300));
  const out = path.join(RAIZ, t.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  return (j.billing || {}).plan_usage_left_pct ?? j.remaining_credits;
}

const lote = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const cola = lote.filter(t => !fs.existsSync(path.join(RAIZ, t.out)));
let cuota = null, mal = 0, ok = 0;
async function trabajador() {
  while (cola.length) {
    const t = cola.shift();
    for (let i = 0; i < 2; i++) {
      try { cuota = await generar(t) ?? cuota; ok++; console.log('ok', t.out); break; }
      catch (e) { console.log(i ? 'FALLO' : 'reintento', t.out, String(e.message).slice(0, 200)); if (i) mal++; }
    }
  }
}
await Promise.all([trabajador(), trabajador()]);
console.log(`hechas ${ok} · fallidas ${mal} · cuota del plan: ${cuota ?? '?'} %`);

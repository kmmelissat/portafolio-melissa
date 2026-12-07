/* Genera lib/img-sizes.json: { "/ruta.jpg": [ancho, alto] } para todas las JPG/PNG de public/.
   <Img> lo usa para darle a next/image las proporciones reales. Correr tras agregar imágenes:
   node scripts/img-sizes.mjs */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = join(import.meta.dirname, "..", "public");

function size(buf) {
  if (buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return null;
}

const out = {};
(function walk(dir) {
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(jpe?g|png)$/i.test(f)) {
      const s = size(readFileSync(p));
      if (s) out["/" + relative(root, p).split(sep).join("/")] = s;
    }
  }
})(root);

writeFileSync(join(import.meta.dirname, "..", "lib", "img-sizes.json"), JSON.stringify(out, null, 0) + "\n");
console.log(Object.keys(out).length, "imágenes");

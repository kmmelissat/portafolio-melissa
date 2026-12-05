import fs from "node:fs";
import path from "node:path";

export type Shot = { id: string; file: string; src: string | null; video: boolean };
export const slots = ["cover", "01", "02"] as const;

function find(dir: string, name: string) {
  const full = path.join(process.cwd(), "public", dir);
  const files = fs.existsSync(full) ? fs.readdirSync(full) : [];
  return files.find((f) => new RegExp(`^${name}\\.(mp4|jpe?g|png)$`, "i").test(f));
}

function shot(dir: string, name: string): Shot {
  const found = find(dir, name), url = dir ? `/${dir}` : "";
  return { id: `${dir}-${name}`, file: ["public", dir, `${name}.jpg`].filter(Boolean).join("/"), src: found ? `${url}/${found}` : null, video: !!found && /mp4$/i.test(found) };
}

/* Lee public/shots/<proyecto>/<nombre>.(mp4|jpg|jpeg|png) en el servidor */
export const getShots = (slug: string) => slots.map((name) => shot(`shots/${slug}`, name));
export const getPortrait = () => shot("", "melissa");

export const getDemo = (name: string) => (fs.existsSync(path.join(process.cwd(), "public", "demos", `${name}.html`)) ? `/demos/${name}.html` : null);

export const getShot = (slug: string, name: string) => shot(`shots/${slug}`, name);

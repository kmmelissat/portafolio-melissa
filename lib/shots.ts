import fs from "node:fs";
import path from "node:path";
import { locked } from "./content";

export type Shot = { id: string; file: string; src: string | null; video: boolean; locked: boolean };
export const slots = ["cover", "01", "02"] as const;

/* Lee public/shots/<proyecto>/<nombre>.(mp4|jpg|jpeg|png) en el servidor */
export function getShots(slug: string): Shot[] {
  const dir = path.join(process.cwd(), "public", "shots", slug);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const isLocked = locked.includes(slug);
  return slots.map((name) => {
    const found = isLocked ? undefined : files.find((f) => new RegExp(`^${name}\\.(mp4|jpe?g|png)$`, "i").test(f));
    return { id: `${slug}-${name}`, file: `public/shots/${slug}/${name}.jpg`, src: found ? `/shots/${slug}/${found}` : null, video: !!found && /mp4$/i.test(found), locked: isLocked };
  });
}

// Echo Orchard hand-in: copy the playable game and its screenshots to the
// grader output folder, then ask the vendored dossier builder for dossier.json.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyFolder(name: string): void {
  const source = join(root, name);
  const target = join(destination, name);
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) {
    // Keep placeholder and OS metadata files (such as .gitkeep and
    // .DS_Store) out of the grader output: only plain relative names belong.
    cpSync(source, target, {
      recursive: true,
      filter: (src) => !basename(src).startsWith("."),
    });
  }
}

mkdirSync(destination, { recursive: true });
copyFolder("game");
copyFolder("screenshots");

try {
  const dossier = buildDossier(destination, dossierCaps);
  writeFileSync(join(destination, "dossier.json"), dossier);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Echo Orchard hand-in failed: ${message}`);
  process.exit(1);
}

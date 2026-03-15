import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";

const projectRoot = resolve(dirname(new URL(import.meta.url).pathname), "..");
const sourceRoot = process.env.DEFENSE_GAME_ASSET_REPO
  ? resolve(process.env.DEFENSE_GAME_ASSET_REPO)
  : "/home/roach/defense-game-assets";
const publicAssetsRoot = resolve(projectRoot, "public/assets");

const copies = [
  {
    from: resolve(sourceRoot, "maps/current/pirate_defense_map_large.png"),
    to: resolve(publicAssetsRoot, "maps/pirate_defense_map_large.png"),
  },
  {
    from: resolve(sourceRoot, "units/pirates"),
    to: resolve(publicAssetsRoot, "units/pirates"),
  },
  {
    from: resolve(sourceRoot, "units/navy"),
    to: resolve(publicAssetsRoot, "units/navy"),
  },
];

if (!existsSync(sourceRoot)) {
  throw new Error(`Asset repo not found: ${sourceRoot}`);
}

rmSync(publicAssetsRoot, { recursive: true, force: true });
mkdirSync(publicAssetsRoot, { recursive: true });

for (const copy of copies) {
  mkdirSync(dirname(copy.to), { recursive: true });
  cpSync(copy.from, copy.to, { recursive: true });
  console.log(`synced ${copy.from} -> ${copy.to}`);
}

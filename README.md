# defense-game

Separate Phaser + Vite + TypeScript repository for the pirate defense prototype.

## Stack

- Phaser 3
- Vite
- TypeScript
- GitHub Pages friendly static deployment

## Asset Source

This repo expects the asset bundle repo at:

- `/home/roach/defense-game-assets`

You can override that path with:

```bash
DEFENSE_GAME_ASSET_REPO=/custom/path npm run sync-assets
```

## First Run

```bash
npm install
npm run sync-assets
npm run dev
```

## Current Playable Scope

- Loads the large pirate defense map
- Shows a bottom unit panel
- Lets you select a pirate unit and click a slot to place it
- Uses gold-limited placement costs
- Spawns a single royal navy wave along a fixed route
- Resolves automatic defender attacks, enemy deaths, gold rewards, and base damage
- Shows victory or defeat when the battle ends

## Controls

- Click a pirate card in the bottom panel to select it
- Click an empty slot on the map to place that unit
- Placement costs gold
- Units attack automatically once placed

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run sync-assets
```

## GitHub Pages

The project can be deployed as a static site on GitHub Pages.

- The Vite `base` path reads from `BASE_PATH`
- GitHub Actions deploys the built `dist/` output to Pages
- Runtime assets are committed into `public/assets`, so Pages does not need access to the separate asset repo

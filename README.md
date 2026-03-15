# defense-game

Separate Phaser + Vite + TypeScript repository for the pirate defense prototype.

## Stack

- Phaser 3
- Vite
- TypeScript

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

## Current Scope

- Loads the large pirate defense map
- Loads pirate defender spritesheets
- Loads royal navy enemy spritesheets
- Displays a single battlefield scene for further gameplay work

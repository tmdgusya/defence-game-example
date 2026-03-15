# First Playable Defense Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the current Phaser map viewer into a first playable defense slice with direct unit placement, a gold economy, one enemy wave, automatic combat, and win/loss resolution.

**Architecture:** Keep `BootScene` focused on asset loading and move all gameplay into `BattleScene` plus a few small data modules. Hardcode map slots, route points, unit stats, and the first wave in dedicated files so the first playable loop stays simple and testable.

**Tech Stack:** Phaser 3, Vite, TypeScript, external asset sync from `/home/roach/defense-game-assets`

**Spec:** `docs/superpowers/specs/2026-03-15-first-playable-defense-design.md`

---

## File Structure

| Action | File | Responsibility |
|--------|------|---------------|
| Create | `src/game/types.ts` | Shared runtime types for defenders, enemies, slots, and battle state |
| Create | `src/data/unitCatalog.ts` | Unit costs, ranges, damage, cooldowns, enemy stats |
| Create | `src/data/slotLayout.ts` | Hardcoded tower-slot coordinates for the large map |
| Create | `src/data/pathLayout.ts` | Hardcoded route points for enemy movement |
| Create | `src/data/waves.ts` | First wave composition and spawn timings |
| Modify | `src/scenes/BattleScene.ts` | Main battle loop, placement flow, spawning, combat, UI |
| Modify | `README.md` | Explain the first playable controls and current scope |

Keep `BootScene` unchanged unless an asset-loading issue appears.

## Chunk 1: Data And Runtime Foundations

### Task 1: Add shared battle types

**Files:**
- Create: `src/game/types.ts`

- [ ] **Step 1: Create the shared runtime type file**

Add types for:

- `DefenderKind`
- `EnemyKind`
- `SlotState`
- `PlacedDefender`
- `EnemyInstance`
- `WaveSpawn`
- `BattleStatus`

- [ ] **Step 2: Keep the types narrow and first-playable only**

Do not include:

- upgrade trees
- sell values
- status effects
- multiple paths

- [ ] **Step 3: Run TypeScript build to confirm the file integrates cleanly**

Run:

```bash
npm run build
```

Expected:

- Build still succeeds

- [ ] **Step 4: Commit**

```bash
git add src/game/types.ts
git commit -m "feat: add first-playable battle types"
```

### Task 2: Add unit, slot, path, and wave data modules

**Files:**
- Create: `src/data/unitCatalog.ts`
- Create: `src/data/slotLayout.ts`
- Create: `src/data/pathLayout.ts`
- Create: `src/data/waves.ts`
- Modify: `src/assets/manifest.ts`

- [ ] **Step 1: Create the unit catalog**

Add defender stats for:

- pirate-cannon
- pirate-captain
- pirate-heavy
- pirate-mage
- pirate-siege

Add enemy stats for:

- navy-soldier
- navy-scout
- navy-heavy
- navy-officer
- navy-admiral

Each defender entry should include:

- cost
- damage
- range
- attack cooldown
- display label
- sprite key

Each enemy entry should include:

- hp
- speed
- reward
- display label
- sprite key

- [ ] **Step 2: Create the hardcoded slot layout**

Add the 13 known large-map slot coordinates in screen-space coordinates matching the current `GAME_WIDTH` and `GAME_HEIGHT`.

- [ ] **Step 3: Create the hardcoded path layout**

Represent the route as ordered points from left-side spawn to right-side exit.

- [ ] **Step 4: Create the first wave config**

Define one wave with timed spawns using the agreed composition:

- 3 soldiers
- 2 scouts
- 1 heavy
- 1 officer
- 1 admiral

- [ ] **Step 5: Keep `manifest.ts` focused on art assets only**

If any gameplay constants have drifted into `manifest.ts`, move them out to the new data modules.

- [ ] **Step 6: Build**

Run:

```bash
npm run build
```

Expected:

- Build succeeds with the new data modules wired in

- [ ] **Step 7: Commit**

```bash
git add src/data/unitCatalog.ts src/data/slotLayout.ts src/data/pathLayout.ts src/data/waves.ts src/assets/manifest.ts
git commit -m "feat: add first-playable battle data modules"
```

## Chunk 2: Placement UI And Battle State

### Task 3: Refactor BattleScene to track state and render the UI

**Files:**
- Modify: `src/scenes/BattleScene.ts`
- Create: `src/game/types.ts` (use existing if already added)
- Create: `src/data/unitCatalog.ts` (use existing if already added)
- Create: `src/data/slotLayout.ts` (use existing if already added)

- [ ] **Step 1: Replace the demo-only placement arrays with scene-owned state**

`BattleScene` should track:

- current gold
- base HP
- selected defender kind or `null`
- slot list with occupancy
- active defenders
- active enemies
- battle status
- remaining spawns

- [ ] **Step 2: Add the top HUD**

Render text for:

- gold
- base HP
- wave status
- status message

- [ ] **Step 3: Add the bottom unit panel**

Render one clickable card per pirate defender type with:

- name
- cost
- selected state

- [ ] **Step 4: Add visible tower-slot markers**

Each slot should be clickable and visually show:

- empty
- hover-ready when a unit is selected
- occupied

- [ ] **Step 5: Implement placement checks**

On slot click:

- require a selected defender
- require an empty slot
- require enough gold
- place the unit
- reduce gold
- clear or keep selection depending on desired feel
- update the status message

- [ ] **Step 6: Build**

Run:

```bash
npm run build
```

Expected:

- The game still builds after the UI and state refactor

- [ ] **Step 7: Commit**

```bash
git add src/scenes/BattleScene.ts
git commit -m "feat: add placement ui and battle state"
```

## Chunk 3: Enemy Wave And Combat Loop

### Task 4: Spawn enemies and move them along the route

**Files:**
- Modify: `src/scenes/BattleScene.ts`
- Create: `src/data/pathLayout.ts` (use existing if already added)
- Create: `src/data/waves.ts` (use existing if already added)

- [ ] **Step 1: Add wave scheduling**

Use Phaser timed events or scene time checks to spawn enemies from the wave definition.

- [ ] **Step 2: Add per-enemy route state**

Each enemy should track:

- current path segment index
- progress along the segment
- current HP
- alive status

- [ ] **Step 3: Update enemy positions every frame**

Move enemies smoothly between path points using speed and delta time.

- [ ] **Step 4: Handle route completion**

When an enemy reaches the final point:

- remove it from play
- reduce base HP
- update the HUD

- [ ] **Step 5: Build**

Run:

```bash
npm run build
```

Expected:

- Build succeeds

- [ ] **Step 6: Commit**

```bash
git add src/scenes/BattleScene.ts src/data/pathLayout.ts src/data/waves.ts
git commit -m "feat: add enemy movement and wave spawning"
```

### Task 5: Add automatic defender attacks and enemy damage

**Files:**
- Modify: `src/scenes/BattleScene.ts`
- Create: `src/data/unitCatalog.ts` (use existing if already added)

- [ ] **Step 1: Add defender cooldown tracking**

Each placed defender should remember:

- attack cooldown timer
- current target or no target

- [ ] **Step 2: Acquire targets in range**

Pick the most-progressed enemy in range for the first implementation.

- [ ] **Step 3: Apply instant-hit attacks**

When a defender cooldown expires:

- damage the target
- show small feedback such as tint flash, attack text, or brief scale pulse

- [ ] **Step 4: Resolve enemy death**

When enemy HP reaches zero:

- remove the enemy
- grant gold
- update HUD values

- [ ] **Step 5: Build**

Run:

```bash
npm run build
```

Expected:

- Build succeeds

- [ ] **Step 6: Commit**

```bash
git add src/scenes/BattleScene.ts src/data/unitCatalog.ts
git commit -m "feat: add automatic combat loop"
```

## Chunk 4: Win/Loss Flow And Cleanup

### Task 6: Add battle resolution

**Files:**
- Modify: `src/scenes/BattleScene.ts`
- Modify: `README.md`

- [ ] **Step 1: Add victory detection**

Victory should trigger when:

- all scheduled enemies have spawned
- no active enemies remain
- base HP is still above zero

- [ ] **Step 2: Add loss detection**

Loss should trigger when:

- base HP reaches zero

- [ ] **Step 3: Freeze gameplay after resolution**

On victory or loss:

- stop further spawning
- stop combat updates
- show a large message overlay

- [ ] **Step 4: Document controls**

Update `README.md` with:

- asset sync command
- dev command
- how to place defenders
- what the first playable includes

- [ ] **Step 5: Build**

Run:

```bash
npm run build
```

Expected:

- Build succeeds
- The documented controls match the current playable behavior

- [ ] **Step 6: Commit**

```bash
git add src/scenes/BattleScene.ts README.md
git commit -m "feat: add first-playable battle resolution"
```

## Review Checklist

- Bottom unit cards are clickable and visually selectable
- Slot placement consumes gold and respects empty/occupied rules
- A full single wave can spawn and move across the map
- Placed defenders attack without extra user input
- Enemies can die and award gold
- Escaped enemies reduce base HP
- The game ends cleanly in victory or loss
- `npm run build` succeeds after each chunk

Plan complete and saved to `docs/superpowers/plans/2026-03-15-first-playable-defense.md`. Ready to execute?

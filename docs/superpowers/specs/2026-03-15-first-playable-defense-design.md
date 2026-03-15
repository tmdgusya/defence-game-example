# First Playable Defense Design

Date: 2026-03-15
Project: `defense-game`

## Summary

Build the first playable slice of the separate web defense game using the existing pirate and royal navy asset bundle. This version must support direct tower placement from a bottom unit panel, gold-limited deployment, a single battle wave, automatic combat, and basic win or loss resolution.

The current repository already loads the large pirate defense map and displays pirate and navy units on screen. This design extends that scaffold into a playable loop.

## Inputs And Current State

- Repo: `/home/roach/defense-game`
- Asset bundle: `/home/roach/defense-game-assets`
- Map: `maps/current/pirate_defense_map_large.png`
- Runtime stack: Phaser 3 + Vite + TypeScript

Current implementation state:

- The app builds successfully with Vite and Phaser.
- `BootScene` preloads the large map and unit spritesheets.
- `BattleScene` displays the map and sample units, but there is no gameplay loop yet.

## Agreed Product Direction

The first playable slice must include:

- A single visible battlefield using the large pirate map
- Bottom panel unit selection
- Click a unit in the panel, then click a valid map slot to place it
- Starting gold and per-unit placement costs
- Enemies moving on a fixed route
- Automatically attacking pirate defenders
- Enemy HP, base HP, gold rewards, and win/loss resolution

The first playable slice must not include:

- Upgrade trees
- Selling or moving placed towers
- Multiple routes
- Multiple waves
- Permanent progression or save data

## Player Loop

The intended loop is:

1. The player starts with a fixed amount of gold
2. The player selects a pirate unit card from the bottom panel
3. The player clicks an empty tower slot on the map
4. If there is enough gold, the unit is placed and gold is reduced
5. A single wave of royal navy enemies enters the path
6. Placed pirate units automatically fire at enemies in range
7. Killing enemies grants gold
8. Enemies that reach the map exit damage the base
9. The player wins if all enemies die first
10. The player loses if base HP reaches zero

## Core Systems

### 1. Unit Selection And Placement

The player interacts with a fixed roster of pirate defender cards. Selecting a card marks it as the active placement choice. Clicking a valid empty slot attempts to place that unit.

Placement rules:

- Only predefined map slots are placeable
- A slot can hold only one defender
- Placement requires enough gold
- A placed unit immediately becomes active in combat
- If placement fails, the game should show a short status message

### 2. Economy

The first version needs only one resource: gold.

Economy rules:

- The player starts with a fixed initial gold amount
- Each pirate unit has a cost
- Killing enemies grants gold
- Gold is not refunded in the first version

Suggested starting balance:

- Start gold: `20`
- Costs:
  - `pirate-cannon`: `4`
  - `pirate-captain`: `6`
  - `pirate-heavy`: `5`
  - `pirate-mage`: `6`
  - `pirate-siege`: `8`

These numbers are intentionally simple and can be tuned later.

### 3. Tower Slots

The large map already has a known slot layout from the asset-production phase. The first playable version should hardcode the slot coordinates rather than detect them from image data.

Slot data should include:

- Unique slot id
- Screen-space x/y position
- Occupied state
- Placed defender reference

The hardcoded slot list is acceptable for the first playable version because the map is fixed and already art-locked.

### 4. Enemy Route And Movement

Enemies move along one fixed path. The route should be represented as ordered points in screen coordinates derived from the large map.

Movement rules:

- Each enemy tracks the current route segment and progress
- Movement speed is unit-specific
- The sprite position should interpolate smoothly between route points
- Reaching the final point damages the base and removes the enemy

Suggested path representation:

- Store route points in a small data file or gameplay config module
- Convert the map asset's internal path into scene coordinates once

### 5. Combat

Placed pirate defenders should auto-target enemies in range.

Combat rules:

- Each defender has range, cooldown, and damage
- Each update tick can acquire the closest or most-progressed enemy in range
- When the cooldown expires, the defender attacks and damages the target
- The target dies when HP reaches zero
- Kills grant gold

The first version does not need projectile simulation. Instant-hit combat is acceptable if the scene still shows readable feedback such as muzzle flashes, tint flashes, or attack text.

### 6. Wave Flow

The first version needs only one wave.

Wave rules:

- The wave consists of a small ordered enemy queue
- Enemies spawn at timed intervals
- Victory happens when the queue is empty and no enemies remain alive
- Loss happens when base HP reaches zero

Suggested first-wave composition:

- 3 soldiers
- 2 scouts
- 1 heavy
- 1 officer
- 1 admiral

This gives enough variety to prove the combat loop without overcomplicating balance.

## UI Layout

### HUD

Top-left or top-center:

- Gold
- Base HP
- Remaining enemies or wave status

Top-right or centered overlay:

- Temporary status messages such as:
  - `Not enough gold`
  - `Placed pirate mage`
  - `Victory`
  - `Base overrun`

### Bottom Unit Panel

The bottom panel should present five pirate unit cards.

Each card needs:

- Unit name
- Cost
- Selection state
- A small visual or icon from the existing spritesheet

Selection behavior:

- Clicking a card selects it
- Clicking the selected card again may deselect it
- The active card should be visually highlighted

### Slot Feedback

Each tower slot should communicate whether it is:

- Empty and available
- Hovered while a unit is selected
- Occupied

The simplest first-pass representation is:

- Empty circle marker
- Gold or bright outline on hover
- Occupied slot hides or dims the marker under the placed unit

## Data Model

Recommended runtime data boundaries:

- `src/data/unitCatalog.ts`
  - Defender costs, damage, range, cooldown, sprite keys
  - Enemy HP, speed, reward
- `src/data/slotLayout.ts`
  - Hardcoded slot coordinates for the large map
- `src/data/pathLayout.ts`
  - Hardcoded route points for enemy movement
- `src/data/waves.ts`
  - First wave composition
- `src/game/types.ts`
  - Shared runtime types for defenders, enemies, slots, and battle state

This split keeps `BattleScene` from turning into a large mixed-responsibility file.

## Scene Structure

Recommended scene responsibilities:

- `BootScene`
  - Load assets only
- `BattleScene`
  - Own battle state and update loop
- Optional future UI scene
  - Not needed for the first playable slice

`BattleScene` should be refactored so the scene itself coordinates sub-systems, but core battle constants and layout data live in dedicated modules.

## Technical Direction

Recommended first-pass implementation choices:

- Use hardcoded slot and path coordinates
- Use instant-hit combat
- Use scene time events for spawning
- Use plain arrays for defenders and enemies
- Use Phaser containers or simple shapes for slot markers and unit cards

These choices are intentionally conservative. They keep the first playable slice focused on proving the game loop instead of building a deep framework too early.

## Validation Criteria

The first playable slice is considered complete when all of the following are true:

- A player can select a pirate unit from the bottom panel
- Clicking an empty slot places the chosen unit if there is enough gold
- Gold decreases on placement
- Enemies spawn and move along the route
- Placed pirate units automatically attack enemies in range
- Enemies lose HP and die
- Kills grant gold
- Escaped enemies reduce base HP
- The game shows a win state when the wave is cleared
- The game shows a loss state when base HP reaches zero

## Suggested Next Steps After This Slice

Once the first playable slice is working, the next logical additions are:

1. Wave start button and prep phase
2. Multiple waves
3. Projectile visuals
4. Defender selling and upgrading
5. Better slot hover and range previews
6. Audio and hit feedback polish

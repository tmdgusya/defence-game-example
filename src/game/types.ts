import Phaser from "phaser";

export type DefenderKind =
  | "pirate-cannon-fire"
  | "pirate-captain-fire"
  | "pirate-heavy-fire"
  | "pirate-mage-fire"
  | "pirate-siege-fire";

export type EnemyKind =
  | "navy-soldier-walk"
  | "navy-scout-walk"
  | "navy-heavy-walk"
  | "navy-officer-walk"
  | "navy-admiral-walk";

export type BattleStatus = "running" | "victory" | "defeat";

export type SlotLayout = {
  id: string;
  x: number;
  y: number;
};

export type WaveSpawn = {
  kind: EnemyKind;
  delayMs: number;
};

export type DefenderStats = {
  kind: DefenderKind;
  label: string;
  textureKey: string;
  animationKey: string;
  cost: number;
  damage: number;
  range: number;
  attackCooldownMs: number;
  scale: number;
};

export type EnemyStats = {
  kind: EnemyKind;
  label: string;
  textureKey: string;
  animationKey: string;
  hp: number;
  speed: number;
  reward: number;
  scale: number;
  originY: number;
};

export type PlacedDefender = {
  id: string;
  kind: DefenderKind;
  slotId: string;
  sprite: Phaser.GameObjects.Sprite;
  cooldownRemainingMs: number;
  stats: DefenderStats;
};

export type SlotState = SlotLayout & {
  marker: Phaser.GameObjects.Arc;
  occupiedBy: PlacedDefender | null;
};

export type EnemyInstance = {
  id: string;
  kind: EnemyKind;
  sprite: Phaser.GameObjects.Sprite;
  hp: number;
  maxHp: number;
  speed: number;
  reward: number;
  pathIndex: number;
  segmentProgress: number;
  distanceTravelled: number;
  alive: boolean;
  healthBarBg: Phaser.GameObjects.Rectangle;
  healthBarFill: Phaser.GameObjects.Rectangle;
  stats: EnemyStats;
};

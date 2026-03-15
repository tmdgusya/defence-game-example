import type { WaveSpawn } from "../game/types";

export const firstWave: WaveSpawn[] = [
  { kind: "navy-soldier-walk", delayMs: 1200 },
  { kind: "navy-soldier-walk", delayMs: 2200 },
  { kind: "navy-soldier-walk", delayMs: 3200 },
  { kind: "navy-scout-walk", delayMs: 4300 },
  { kind: "navy-scout-walk", delayMs: 5100 },
  { kind: "navy-heavy-walk", delayMs: 6600 },
  { kind: "navy-officer-walk", delayMs: 8200 },
  { kind: "navy-admiral-walk", delayMs: 9800 },
];

import Phaser from "phaser";
import { BattleScene } from "../scenes/BattleScene";
import { BootScene } from "../scenes/BootScene";

export const GAME_WIDTH = 192 * 4;
export const GAME_HEIGHT = 112 * 4;

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#09151f",
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  scene: [BootScene, BattleScene],
};

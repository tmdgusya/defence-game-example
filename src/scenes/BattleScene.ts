import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../game/config";
import { mapAsset, navyUnits, pirateUnits } from "../assets/manifest";

type DisplayUnit = {
  id: string;
  x: number;
  y: number;
  scale: number;
  tint?: number;
  label: string;
  originY?: number;
};

const defenders: DisplayUnit[] = [
  { id: "pirate-captain-fire-sheet", x: 160, y: 346, scale: 1.55, label: "Captain" },
  { id: "pirate-cannon-fire-sheet", x: 246, y: 312, scale: 1.5, label: "Cannon" },
  { id: "pirate-heavy-fire-sheet", x: 330, y: 300, scale: 1.5, label: "Heavy" },
  { id: "pirate-mage-fire-sheet", x: 452, y: 194, scale: 1.45, label: "Mage" },
  { id: "pirate-siege-fire-sheet", x: 612, y: 208, scale: 1.5, label: "Siege" },
];

const enemies: DisplayUnit[] = [
  { id: "navy-soldier-walk-sheet", x: 96, y: 350, scale: 1.35, label: "Soldier", originY: 0.92 },
  { id: "navy-scout-walk-sheet", x: 220, y: 350, scale: 1.35, label: "Scout", originY: 0.92 },
  { id: "navy-heavy-walk-sheet", x: 526, y: 254, scale: 1.35, label: "Heavy", originY: 0.92 },
  { id: "navy-officer-walk-sheet", x: 676, y: 338, scale: 1.35, label: "Officer", originY: 0.92 },
  { id: "navy-admiral-walk-sheet", x: 726, y: 194, scale: 1.35, label: "Admiral", originY: 0.92 },
];

export class BattleScene extends Phaser.Scene {
  constructor() {
    super("battle");
  }

  create() {
    this.cameras.main.setBackgroundColor("#09151f");

    const background = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, mapAsset.key);
    background.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    background.setOrigin(0.5);

    this.addOverlay();
    this.registerAnimations();

    defenders.forEach((unit) => this.spawnAnimatedUnit(unit));
    enemies.forEach((unit) => this.spawnAnimatedUnit(unit));
  }

  private addOverlay() {
    const panel = this.add.rectangle(16, 16, 264, 98, 0x102535, 0.88).setOrigin(0, 0);
    panel.setStrokeStyle(2, 0xe0bf77, 0.9);

    this.add
      .text(28, 24, "Pirate Defense Prototype", {
        color: "#f6e2b7",
        fontFamily: "Trebuchet MS",
        fontSize: "24px",
        fontStyle: "bold",
      });

    this.add.text(
      28,
      58,
      "External repo scaffold\n- large map loaded\n- pirate defenders staged\n- navy enemies staged",
      {
        color: "#d7e8f8",
        fontFamily: "Verdana",
        fontSize: "15px",
        lineSpacing: 8,
      },
    );

    this.add
      .text(GAME_WIDTH - 20, GAME_HEIGHT - 18, "Assets synced from /home/roach/defense-game-assets", {
        color: "#e8d8a6",
        fontFamily: "Verdana",
        fontSize: "14px",
      })
      .setOrigin(1, 1);
  }

  private registerAnimations() {
    for (const unit of [...pirateUnits, ...navyUnits]) {
      const animationKey = `${unit.id}-anim`;
      if (this.anims.exists(animationKey)) {
        continue;
      }

      this.anims.create({
        key: animationKey,
        frames: this.anims.generateFrameNumbers(unit.sheetTextureKey, {
          start: 0,
          end: 3,
        }),
        frameRate: unit.frameRate,
        repeat: -1,
      });
    }
  }

  private spawnAnimatedUnit(unit: DisplayUnit) {
    const sprite = this.add.sprite(unit.x, unit.y, unit.id);
    sprite.setScale(unit.scale);
    sprite.setOrigin(0.5, unit.originY ?? 0.88);
    sprite.play(`${unit.id.replace("-sheet", "")}-anim`);

    if (unit.tint) {
      sprite.setTint(unit.tint);
    }

    this.add
      .text(unit.x, unit.y + 10, unit.label, {
        color: "#fff5cf",
        fontFamily: "Verdana",
        fontSize: "12px",
        backgroundColor: "#1b2d3c",
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 0);
  }
}

import Phaser from "phaser";
import { allUnits, mapAsset } from "../assets/manifest";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    this.load.image(mapAsset.key, mapAsset.path);

    for (const unit of allUnits) {
      this.load.spritesheet(unit.sheetTextureKey, unit.imagePath, {
        frameWidth: unit.frameWidth,
        frameHeight: unit.frameHeight,
      });
      this.load.json(`${unit.id}-meta`, unit.atlasPath);
    }
  }

  create() {
    this.scene.start("battle");
  }
}

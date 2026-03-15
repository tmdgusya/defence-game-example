import Phaser from "phaser";
import { mapAsset, navyUnits, pirateUnits } from "../assets/manifest";
import { defenderCatalog, defenderOrder, enemyCatalog, startingBaseHp, startingGold } from "../data/unitCatalog";
import { pathPoints } from "../data/pathLayout";
import { slotLayout } from "../data/slotLayout";
import { firstWave } from "../data/waves";
import { GAME_HEIGHT, GAME_WIDTH } from "../game/config";
import type { BattleStatus, DefenderKind, EnemyInstance, PlacedDefender, SlotState, WaveSpawn } from "../game/types";

const PANEL_HEIGHT = 90;
const SLOT_RADIUS = 10;

export class BattleScene extends Phaser.Scene {
  private gold = startingGold;
  private baseHp = startingBaseHp;
  private battleStatus: BattleStatus = "running";
  private selectedDefender: DefenderKind | null = null;
  private defenders: PlacedDefender[] = [];
  private enemies: EnemyInstance[] = [];
  private slots: SlotState[] = [];
  private pendingSpawns: WaveSpawn[] = [...firstWave];
  private battleStartAt = 0;
  private totalSpawnCount = firstWave.length;
  private statusUntil = 0;

  private goldText!: Phaser.GameObjects.Text;
  private hpText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private overlayText!: Phaser.GameObjects.Text;
  private panelCards = new Map<DefenderKind, Phaser.GameObjects.Container>();

  constructor() {
    super("battle");
  }

  create() {
    this.cameras.main.setBackgroundColor("#09151f");
    this.registerAnimations();

    const background = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, mapAsset.key);
    background.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    background.setOrigin(0.5);

    this.drawPathPreview();
    this.createHud();
    this.createSlots();
    this.createBottomPanel();
    this.createOverlay();

    this.battleStartAt = this.time.now + 900;
    this.setStatus("Select a pirate and click a slot to deploy.", 4000);
    this.refreshHud();
    this.refreshSlotMarkers();
    this.refreshPanelSelection();
  }

  update(time: number, delta: number) {
    this.updateStatusVisibility(time);

    if (this.battleStatus !== "running") {
      return;
    }

    this.processSpawns(time);
    this.updateEnemies(delta);
    this.updateDefenders(delta);
    this.updateHealthBars();
    this.checkBattleResolution();
  }

  private createHud() {
    const panel = this.add.rectangle(16, 16, 250, 122, 0x102535, 0.9).setOrigin(0, 0);
    panel.setStrokeStyle(2, 0xe0bf77, 0.9);

    this.add.text(28, 24, "Pirate Defense", {
      color: "#f6e2b7",
      fontFamily: "Trebuchet MS",
      fontSize: "24px",
      fontStyle: "bold",
    });

    this.goldText = this.add.text(28, 58, "", {
      color: "#fff4bf",
      fontFamily: "Verdana",
      fontSize: "16px",
    });

    this.hpText = this.add.text(28, 82, "", {
      color: "#ffd0b7",
      fontFamily: "Verdana",
      fontSize: "16px",
    });

    this.waveText = this.add.text(28, 106, "", {
      color: "#d7e8f8",
      fontFamily: "Verdana",
      fontSize: "14px",
    });

    this.statusText = this.add.text(GAME_WIDTH / 2, 28, "", {
      color: "#fef4d4",
      fontFamily: "Verdana",
      fontSize: "15px",
      backgroundColor: "#17344d",
      padding: { x: 8, y: 4 },
    });
    this.statusText.setOrigin(0.5, 0);
    this.statusText.setDepth(40);
  }

  private createOverlay() {
    this.overlayText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 24, "", {
      color: "#fff5cf",
      fontFamily: "Trebuchet MS",
      fontSize: "48px",
      fontStyle: "bold",
      align: "center",
      padding: { x: 18, y: 10 },
      backgroundColor: "#102535",
    });
    this.overlayText.setOrigin(0.5);
    this.overlayText.setDepth(80);
    this.overlayText.setVisible(false);
  }

  private createBottomPanel() {
    const panelY = GAME_HEIGHT - PANEL_HEIGHT;
    const panel = this.add.rectangle(GAME_WIDTH / 2, panelY + PANEL_HEIGHT / 2, GAME_WIDTH - 24, PANEL_HEIGHT - 8, 0x11263a, 0.94);
    panel.setStrokeStyle(2, 0xe0bf77, 0.9);
    panel.setDepth(20);

    this.add.text(24, panelY + 8, "Choose a pirate unit, then click an empty slot", {
      color: "#f6e2b7",
      fontFamily: "Verdana",
      fontSize: "14px",
    }).setDepth(21);

    const cardWidth = 136;
    const gap = 10;
    const totalWidth = defenderOrder.length * cardWidth + (defenderOrder.length - 1) * gap;
    let x = (GAME_WIDTH - totalWidth) / 2;

    defenderOrder.forEach((kind) => {
      const stats = defenderCatalog[kind];
      const container = this.add.container(x, panelY + 28);
      container.setDepth(22);

      const rect = this.add.rectangle(0, 0, cardWidth, 52, 0x1a3851, 0.96).setOrigin(0, 0);
      rect.setStrokeStyle(2, 0x6f8799, 0.8);
      rect.setInteractive({ useHandCursor: true });
      rect.on("pointerdown", () => this.toggleDefenderSelection(kind));

      const sprite = this.add.sprite(20, 26, stats.textureKey, 0);
      sprite.setScale(0.22);
      sprite.setOrigin(0.5, 0.9);
      sprite.play(stats.animationKey);

      const title = this.add.text(40, 8, stats.label, {
        color: "#fef3cb",
        fontFamily: "Verdana",
        fontSize: "13px",
        fontStyle: "bold",
      });

      const cost = this.add.text(40, 28, `${stats.cost} gold`, {
        color: "#cfe4ff",
        fontFamily: "Verdana",
        fontSize: "12px",
      });

      container.add([rect, sprite, title, cost]);
      this.panelCards.set(kind, container);
      x += cardWidth + gap;
    });
  }

  private createSlots() {
    this.slots = slotLayout.map((slot) => {
      const marker = this.add.circle(slot.x, slot.y, SLOT_RADIUS, 0x17344d, 0.5);
      marker.setStrokeStyle(3, 0xf0d589, 0.85);
      marker.setDepth(12);
      marker.setInteractive({ useHandCursor: true });
      marker.on("pointerdown", () => this.tryPlaceDefender(slot.id));
      marker.on("pointerover", () => this.onSlotHover(slot.id, true));
      marker.on("pointerout", () => this.onSlotHover(slot.id, false));
      return {
        ...slot,
        marker,
        occupiedBy: null,
      };
    });
  }

  private drawPathPreview() {
    const graphics = this.add.graphics();
    graphics.setDepth(5);
    graphics.lineStyle(5, 0xffffff, 0.08);
    graphics.beginPath();
    graphics.moveTo(pathPoints[0].x, pathPoints[0].y);
    for (const point of pathPoints.slice(1)) {
      graphics.lineTo(point.x, point.y);
    }
    graphics.strokePath();
  }

  private onSlotHover(slotId: string, hovering: boolean) {
    const slot = this.slots.find((entry) => entry.id === slotId);
    if (!slot || slot.occupiedBy) {
      return;
    }

    if (hovering && this.selectedDefender) {
      slot.marker.setStrokeStyle(4, 0x69f0ae, 1);
    } else {
      this.refreshSlotMarkers();
    }
  }

  private toggleDefenderSelection(kind: DefenderKind) {
    this.selectedDefender = this.selectedDefender === kind ? null : kind;
    this.refreshPanelSelection();
    this.refreshSlotMarkers();

    if (this.selectedDefender) {
      this.setStatus(`${defenderCatalog[this.selectedDefender].label} ready to place`, 1800);
    }
  }

  private tryPlaceDefender(slotId: string) {
    if (this.battleStatus !== "running") {
      return;
    }

    const slot = this.slots.find((entry) => entry.id === slotId);
    if (!slot) {
      return;
    }

    if (!this.selectedDefender) {
      this.setStatus("Select a pirate unit first.", 1500);
      return;
    }

    if (slot.occupiedBy) {
      this.setStatus("That slot is already occupied.", 1500);
      return;
    }

    const stats = defenderCatalog[this.selectedDefender];
    if (this.gold < stats.cost) {
      this.setStatus("Not enough gold.", 1500);
      return;
    }

    this.gold -= stats.cost;
    const sprite = this.add.sprite(slot.x, slot.y + 6, stats.textureKey, 0);
    sprite.setScale(stats.scale);
    sprite.setOrigin(0.5, 0.9);
    sprite.setDepth(18);
    sprite.play(stats.animationKey);

    const defender: PlacedDefender = {
      id: `${slot.id}-${stats.kind}`,
      kind: stats.kind,
      slotId: slot.id,
      sprite,
      cooldownRemainingMs: 300,
      stats,
    };

    slot.occupiedBy = defender;
    slot.marker.setVisible(false);
    this.defenders.push(defender);
    this.refreshHud();
    this.refreshSlotMarkers();
    this.setStatus(`Placed ${stats.label}.`, 1400);
  }

  private processSpawns(time: number) {
    while (this.pendingSpawns.length > 0 && time >= this.battleStartAt + this.pendingSpawns[0].delayMs) {
      const spawn = this.pendingSpawns.shift();
      if (!spawn) {
        return;
      }
      this.spawnEnemy(spawn.kind);
      this.refreshHud();
    }
  }

  private spawnEnemy(kind: WaveSpawn["kind"]) {
    const stats = enemyCatalog[kind];
    const spawnPoint = pathPoints[0];
    const sprite = this.add.sprite(spawnPoint.x, spawnPoint.y, stats.textureKey, 0);
    sprite.setScale(stats.scale);
    sprite.setOrigin(0.5, stats.originY);
    sprite.setDepth(18);
    sprite.play(stats.animationKey);

    const healthBarBg = this.add.rectangle(spawnPoint.x, spawnPoint.y - 22, 20, 3, 0x1b1b1b, 0.9).setDepth(19);
    const healthBarFill = this.add.rectangle(spawnPoint.x - 10, spawnPoint.y - 22, 20, 3, 0x78e08f, 1)
      .setOrigin(0, 0.5)
      .setDepth(20);

    this.enemies.push({
      id: `${kind}-${this.time.now}-${Math.random().toString(16).slice(2, 8)}`,
      kind,
      sprite,
      hp: stats.hp,
      maxHp: stats.hp,
      speed: stats.speed,
      reward: stats.reward,
      pathIndex: 0,
      segmentProgress: 0,
      distanceTravelled: 0,
      alive: true,
      healthBarBg,
      healthBarFill,
      stats,
    });
  }

  private updateEnemies(delta: number) {
    for (const enemy of this.enemies) {
      if (!enemy.alive) {
        continue;
      }

      let remainingDistance = enemy.speed * (delta / 1000);

      while (remainingDistance > 0 && enemy.pathIndex < pathPoints.length - 1) {
        const from = pathPoints[enemy.pathIndex];
        const to = pathPoints[enemy.pathIndex + 1];
        const segmentLength = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
        const distanceOnSegment = enemy.segmentProgress * segmentLength;
        const roomLeft = segmentLength - distanceOnSegment;

        if (remainingDistance >= roomLeft) {
          enemy.distanceTravelled += roomLeft;
          remainingDistance -= roomLeft;
          enemy.pathIndex += 1;
          enemy.segmentProgress = 0;
        } else {
          enemy.distanceTravelled += remainingDistance;
          enemy.segmentProgress += remainingDistance / segmentLength;
          remainingDistance = 0;
        }
      }

      if (enemy.pathIndex >= pathPoints.length - 1) {
        this.handleEnemyEscape(enemy);
        continue;
      }

      const current = pathPoints[enemy.pathIndex];
      const next = pathPoints[enemy.pathIndex + 1];
      const x = Phaser.Math.Linear(current.x, next.x, enemy.segmentProgress);
      const y = Phaser.Math.Linear(current.y, next.y, enemy.segmentProgress);
      enemy.sprite.setPosition(x, y);
      enemy.healthBarBg.setPosition(x, y - 22);
      enemy.healthBarFill.setPosition(x - 10, y - 22);
    }

    this.enemies = this.enemies.filter((enemy) => enemy.alive);
  }

  private updateHealthBars() {
    for (const enemy of this.enemies) {
      const ratio = Phaser.Math.Clamp(enemy.hp / enemy.maxHp, 0, 1);
      enemy.healthBarFill.width = 20 * ratio;
      enemy.healthBarFill.fillColor = ratio > 0.5 ? 0x78e08f : ratio > 0.25 ? 0xf6b93b : 0xeb4d4b;
    }
  }

  private updateDefenders(delta: number) {
    for (const defender of this.defenders) {
      defender.cooldownRemainingMs -= delta;
      if (defender.cooldownRemainingMs > 0) {
        continue;
      }

      const target = this.findTargetForDefender(defender);
      if (!target) {
        defender.cooldownRemainingMs = 120;
        continue;
      }

      defender.cooldownRemainingMs = defender.stats.attackCooldownMs;
      this.fireAtTarget(defender, target);
    }
  }

  private findTargetForDefender(defender: PlacedDefender) {
    let bestTarget: EnemyInstance | null = null;
    let bestProgress = -1;
    const rangeSquared = defender.stats.range * defender.stats.range;

    for (const enemy of this.enemies) {
      if (!enemy.alive) {
        continue;
      }

      const dx = enemy.sprite.x - defender.sprite.x;
      const dy = enemy.sprite.y - defender.sprite.y;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared > rangeSquared) {
        continue;
      }

      if (enemy.distanceTravelled > bestProgress) {
        bestProgress = enemy.distanceTravelled;
        bestTarget = enemy;
      }
    }

    return bestTarget;
  }

  private fireAtTarget(defender: PlacedDefender, enemy: EnemyInstance) {
    const beam = this.add.line(0, 0, defender.sprite.x, defender.sprite.y - 6, enemy.sprite.x, enemy.sprite.y - 10, 0xfff2a8, 0.9);
    beam.setLineWidth(1.5, 1.5);
    beam.setDepth(17);

    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 100,
      onComplete: () => beam.destroy(),
    });

    defender.sprite.setScale(defender.stats.scale * 1.08);
    this.tweens.add({
      targets: defender.sprite,
      scaleX: defender.stats.scale,
      scaleY: defender.stats.scale,
      duration: 120,
      ease: "Quad.Out",
    });

    enemy.hp -= defender.stats.damage;
    enemy.sprite.setTintFill(0xf8c291);
    this.time.delayedCall(70, () => {
      if (enemy.sprite.active) {
        enemy.sprite.clearTint();
      }
    });

    if (enemy.hp <= 0) {
      this.killEnemy(enemy);
    }
  }

  private killEnemy(enemy: EnemyInstance) {
    if (!enemy.alive) {
      return;
    }

    enemy.alive = false;
    enemy.sprite.destroy();
    enemy.healthBarBg.destroy();
    enemy.healthBarFill.destroy();
    this.gold += enemy.reward;
    this.refreshHud();
    this.setStatus(`Defeated ${enemy.stats.label}. +${enemy.reward} gold`, 900);
  }

  private handleEnemyEscape(enemy: EnemyInstance) {
    if (!enemy.alive) {
      return;
    }

    enemy.alive = false;
    enemy.sprite.destroy();
    enemy.healthBarBg.destroy();
    enemy.healthBarFill.destroy();
    this.baseHp -= 1;
    this.refreshHud();
    this.setStatus(`${enemy.stats.label} reached the fort!`, 1200);
  }

  private checkBattleResolution() {
    if (this.baseHp <= 0) {
      this.baseHp = 0;
      this.battleStatus = "defeat";
      this.refreshHud();
      this.overlayText.setText("Defeat\nThe fort has fallen.");
      this.overlayText.setVisible(true);
      return;
    }

    if (this.pendingSpawns.length === 0 && this.enemies.length === 0) {
      this.battleStatus = "victory";
      this.overlayText.setText("Victory\nThe wave is defeated.");
      this.overlayText.setVisible(true);
      this.setStatus("Victory!", 4000);
    }
  }

  private setStatus(message: string, durationMs: number) {
    this.statusText.setText(message);
    this.statusText.setVisible(true);
    this.statusUntil = this.time.now + durationMs;
  }

  private updateStatusVisibility(time: number) {
    if (this.statusText.visible && time > this.statusUntil && this.battleStatus === "running") {
      this.statusText.setVisible(false);
    }
  }

  private refreshHud() {
    const remaining = this.pendingSpawns.length + this.enemies.length;
    const spawned = this.totalSpawnCount - this.pendingSpawns.length;
    this.goldText.setText(`Gold: ${this.gold}`);
    this.hpText.setText(`Base HP: ${this.baseHp}`);
    this.waveText.setText(`Wave: ${spawned}/${this.totalSpawnCount} spawned • ${remaining} remaining`);
  }

  private refreshSlotMarkers() {
    for (const slot of this.slots) {
      if (slot.occupiedBy) {
        slot.marker.setVisible(false);
        continue;
      }

      slot.marker.setVisible(true);
      slot.marker.setFillStyle(this.selectedDefender ? 0x234b6a : 0x17344d, this.selectedDefender ? 0.8 : 0.5);
      slot.marker.setStrokeStyle(3, this.selectedDefender ? 0x69f0ae : 0xf0d589, this.selectedDefender ? 1 : 0.85);
    }
  }

  private refreshPanelSelection() {
    for (const kind of defenderOrder) {
      const container = this.panelCards.get(kind);
      if (!container) {
        continue;
      }

      const rect = container.first as Phaser.GameObjects.Rectangle;
      const selected = this.selectedDefender === kind;
      rect.setFillStyle(selected ? 0x28557a : 0x1a3851, 0.96);
      rect.setStrokeStyle(2, selected ? 0xf4d06f : 0x6f8799, 1);
    }
  }

  private registerAnimations() {
    for (const unit of [...pirateUnits, ...navyUnits]) {
      const animationKey = `${unit.id}-anim`;
      if (this.anims.exists(animationKey)) {
        continue;
      }

      this.anims.create({
        key: animationKey,
        frames: this.anims.generateFrameNumbers(unit.sheetTextureKey, { start: 0, end: 3 }),
        frameRate: unit.frameRate,
        repeat: -1,
      });
    }
  }
}

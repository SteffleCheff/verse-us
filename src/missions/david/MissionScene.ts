import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import type { DavidState } from './logic.ts';
import settings from './settings.json';

export class MissionScene extends MissionView<DavidState> {
  readonly storyY = 116;
  private david!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private sheep: { sprite: Sprite; mark: Phaser.GameObjects.Text }[] = [];
  private raider!: Sprite;
  private sun!: Phaser.GameObjects.Container;
  private evening!: Phaser.GameObjects.Rectangle;
  private warning!: Phaser.GameObjects.Container;
  private butterflies: Phaser.GameObjects.Rectangle[][] = [];

  build() {
    this.backdrop('pasture');
    this.sun = this.scene.add.container(0, 0, [this.scene.add.rectangle(0, 0, 40, 40, 0xfae8a0), this.scene.add.rectangle(-2, -2, 28, 28, 0xffffff)]).setDepth(-999);
    this.under = this.shadow(40);
    this.david = this.sprite('david');
    this.sheep = this.state.sheep.map(() => ({ sprite: this.sprite('core/sheep'), mark: this.exclamation() }));
    this.raider = this.sprite('core/lion').setVisible(false);
    this.warning = this.scene.add.container(0, 0, [this.scene.add.circle(0, 0, 26, 0xe0412f).setStrokeStyle(4, 0x160906), this.exclamation()]).setDepth(900).setVisible(false);
    this.evening = this.scene.add.rectangle(480, 270, 960, 540, 0xe8702a, 0).setDepth(800);
    this.butterflies = [0xffffff, 0xf6cf55, 0x9fd0ff].map((color) => [0, 1].map(() => this.scene.add.rectangle(0, 0, 6, 8, color).setDepth(790)));
  }

  private exclamation() {
    return bigWord(this.scene, 0, 0, '!').setDepth(890);
  }

  get hero() {
    return this.david;
  }

  update() {
    const { david, sheep, raider, story, time, help } = this.state;
    this.place(this.david, david.x, david.y);
    this.under.setPosition(david.x, david.y - 2);
    this.animate(this.david, david.moving && !story, david.facing, 11);

    sheep.forEach((one, i) => {
      const { sprite, mark } = this.sheep[i];
      this.place(sprite, one.x, one.y).setFlipX(one.facing < 0).setVisible(one.mood !== 'taken');
      sprite.setFrame(one.moving && !story ? 2 + (Math.floor(this.clock * 8 + i) % 4) : Math.floor(this.clock * 1.4 + i * 0.6) % 2);
      mark.setPosition(one.x, one.y - 58 + Math.sin(this.clock * 7 + i) * 4).setVisible(one.mood === 'straying' && !this.state.done);
      mark.setScale(help ? 1.6 : 1);
    });

    this.raider.setVisible(Boolean(raider));
    this.warning.setVisible(false);
    if (raider) {
      const carrying = raider.phase === 'carrying';
      this.raider.setTexture(carrying ? this.key(`${raider.kind}-carrying`) : `core/${raider.kind}`);
      const step = Math.floor(this.clock * (raider.phase === 'fleeing' ? 14 : 7)) % 4;
      this.place(this.raider, raider.x, raider.y).setFrame(carrying ? step : 2 + step).setFlipX(raider.facing < 0);
      this.warning.setVisible(raider.phase !== 'fleeing').setScale(1 + this.glow * 0.15);
      this.warning.setPosition(Math.min(925, Math.max(35, raider.x)), raider.y - 92);
    }
    this.butterflies.forEach((wings, i) => {
      const t = this.clock * 0.5 + i * 9;
      const [x, y] = [200 + i * 270 + Math.sin(t) * 90, 270 + i * 60 + Math.sin(t * 2.3) * 34];
      const open = Math.floor(this.clock * 9 + i) % 2 ? 4 : 2;
      wings.forEach((wing, side) => wing.setPosition(Math.round((x + (side ? open : -open)) / 2) * 2, Math.round(y / 2) * 2).setSize(open * 2 - 2, 8));
    });
    // The sun shows how much of the day has passed.
    const day = Math.min(1, time / settings.seconds);
    this.sun.setPosition(90 + day * 780, 46 - Math.sin(day * Math.PI) * 20);
    this.evening.setFillStyle(0xe8702a, Math.max(0, day - 0.6) * 0.55);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'call') {
      const ring = this.scene.add.circle(event.x!, event.y!, settings.callReach).setStrokeStyle(5, 0xffffff).setScale(0.2).setDepth(700);
      this.scene.tweens.add({ targets: ring, scale: 1, alpha: 0, duration: 500, onComplete: () => ring.destroy() });
    }
  }
}

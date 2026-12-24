import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { need, type MannaState, type Patch } from './logic.ts';
import settings from './settings.json';

const SQUARE = 17;
const SITTING = 11;
const NEIGHBOURS = ['core/woman', 'core/man', 'core/shepherd', 'core/naomi'];

export class MissionScene extends MissionView<MannaState> {
  private child!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private patches = new Map<Patch, Sprite>();
  private squares!: Phaser.GameObjects.Graphics;
  private sun!: Phaser.GameObjects.Graphics;
  private heat!: Phaser.GameObjects.Rectangle;
  private dark!: Phaser.GameObjects.Rectangle;
  private dayWord!: Phaser.GameObjects.Text;
  private neighbours: Sprite[] = [];

  private smoke: Phaser.GameObjects.Rectangle[] = [];

  build() {
    const { add } = this.scene;
    this.backdrop('camp');
    this.sun = add.graphics().setDepth(-990);
    this.smoke = Array.from({ length: 27 }, () => add.rectangle(0, 0, 8, 8, 0xe8e0e4).setDepth(-980));
    this.neighbours = NEIGHBOURS.map((key) => this.sprite(key));
    this.under = this.shadow(30);
    this.child = this.sprite('core/sister');
    this.squares = add.graphics().setDepth(870);
    this.heat = add.rectangle(480, 270, 960, 540, 0xffb040, 1).setDepth(860).setAlpha(0);
    this.dark = add.rectangle(480, 270, 960, 540, 0x0a1030, 1).setDepth(880).setAlpha(0);
    this.dayWord = bigWord(this.scene, 480, 116, '').setDepth(885);
  }

  get hero() {
    return this.child;
  }

  update(seconds: number) {
    const { child, patches, sun, night, day, story, help, done } = this.state;
    this.place(this.child, child.x, child.y);
    // Thin smoke rises between the tents, except on the day of rest.
    this.smoke.forEach((puff, i) => {
      const age = (this.clock * 0.16 + Math.floor(i / 3) / 9) % 1;
      puff.setPosition(Math.round((285 + (i % 3) * 265 + Math.sin(age * 5 + i) * 12 + age * 26) / 2) * 2, Math.round((192 - age * 84) / 2) * 2).setAlpha((1 - age) * 0.55).setScale(1 + age).setVisible(!done);
    });
    this.animate(this.child, child.moving && !story, child.facing, 11);
    if (done) this.child.setFrame(SITTING);
    this.under.setPosition(child.x, child.y - 2);

    // The sun climbs from above the hills to the top.
    const [x, y] = [230 + sun * 480, 92 - Math.sin(sun * Math.PI * 0.5) * 50];
    const size = 22 + Math.floor(this.clock * 3) % 2 * 2;
    this.sun.clear();
    this.sun.fillStyle(0xfff0a0, 0.45).fillRect(x - size - 8, y - size, 2 * size + 16, 2 * size).fillRect(x - size, y - size - 8, 2 * size, 2 * size + 16);
    this.sun.fillStyle(0xffffff).fillRect(x - 20, y - 24, 40, 48).fillRect(x - 24, y - 20, 48, 40);
    this.heat.setAlpha(Math.max(0, sun - settings.meltFrom) * 0.45);

    for (const [patch, sprite] of this.patches) {
      if (patches.includes(patch)) continue;
      sprite.destroy();
      this.patches.delete(patch);
    }
    patches.forEach((patch, i) => {
      let sprite = this.patches.get(patch);
      if (!sprite) this.patches.set(patch, (sprite = this.sprite('flakes', patch.x, patch.y + 12).setDepth(patch.y - 30)));
      const glint = Math.floor(this.clock * 2 + i * 0.7) % 4 === 0 || (help && this.glow > 0.6);
      sprite.setFrame((patch.size - 1) * 2 + (glint ? 1 : 0));
    });

    this.neighbours.forEach((person, i) => {
      const slow = this.clock * 0.35 + i * 2.1;
      const walking = Math.sin(slow * 2) > 0;
      const px = 330 + i * 160 + Math.round((Math.sin(slow) * 30) / 2) * 2;
      this.place(person, px, 262 + (i % 2) * 10);
      if (done) this.place(person, 330 + i * 130, 330 + (i % 2) * 40).setFrame(SITTING).setFlipX(i > 1);
      else if (night > 0) person.setFrame(0);
      else if (walking) this.animate(person, true, Math.cos(slow) > 0 ? 1 : -1, 5);
      else person.setFrame(6 + (Math.floor(this.clock * 2 + i) % 2));
    });

    const goal = night > 0 ? Math.min(0.72, night, settings.nightSeconds - night) : 0;
    this.dark.setAlpha(this.dark.alpha + (goal - this.dark.alpha) * Math.min(1, seconds * 8));
    this.dayWord.setText(this.t('day', { day: done ? 7 : day + 1 })).setVisible(done || sun < 0.12 || night > 0);
    this.drawSquares();
  }

  /** One square for every bit the family needs. Too much is red and has a cross. */
  private drawSquares() {
    const { child, basket, night, done } = this.state;
    const wanted = need(this.state);
    const all = Math.max(wanted, basket);
    const columns = Math.min(all, 7);
    const g = this.squares.clear().setVisible(night <= 0 && !done);
    const [w, rows] = [columns * SQUARE + 8, Math.ceil(all / 7)];
    const left = Math.round(Math.min(950 - w, Math.max(10, child.x - w / 2)));
    const top = Math.round(child.y - 88 - rows * SQUARE);
    g.fillStyle(0x160906).fillRect(left - 3, top - 3, w + 6, rows * SQUARE + 14).fillStyle(0x0c2a72).fillRect(left, top, w, rows * SQUARE + 8);
    for (let i = 0; i < all; i++) {
      const [x, y] = [left + 6 + (i % 7) * SQUARE, top + 5 + Math.floor(i / 7) * SQUARE];
      const extra = i >= wanted;
      g.fillStyle(extra ? 0xe0412f : i < basket ? 0xffffff : 0x26407a).fillRect(x, y, SQUARE - 4, SQUARE - 4);
      if (extra) g.lineStyle(2, 0xffffff).lineBetween(x + 2, y + 2, x + 10, y + 10).lineBetween(x + 10, y + 2, x + 2, y + 10);
    }
    if (basket === wanted) g.lineStyle(4, 0xf6cf55, this.glow).strokeRect(left - 5, top - 5, w + 10, rows * SQUARE + 18);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'melt') {
      const drop = this.scene.add.ellipse(event.x, event.y, 34, 12, 0xffffff, 0.6).setDepth(850);
      this.scene.tweens.add({ targets: drop, y: event.y! - 30, alpha: 0, duration: 700, onComplete: () => drop.destroy() });
    }
    if (event.type === 'shared') {
      const words = bigWord(this.scene, 480, 220, this.t('shared'), '#F6CF55').setDepth(890);
      this.scene.tweens.add({ targets: words, alpha: 0, delay: 1500, duration: 400, onComplete: () => words.destroy() });
    }
  }
}

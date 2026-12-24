import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { PLACES, type BreadState } from './logic.ts';
import settings from './settings.json';

const FOOD = { bread: 0, fish: 1 };

export class MissionScene extends MissionView<BreadState> {
  readonly storyY = 116;
  private helper!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private held!: Sprite;
  private groups: { people: Sprite; bubble: Phaser.GameObjects.Graphics; wish: Sprite; happy: number }[] = [];
  private places: Sprite[] = [];
  private standing: Sprite[] = [];
  private stack: Sprite[] = [];
  private store: Sprite[] = [];
  private counter!: Phaser.GameObjects.Text;
  /** Seconds in which all bubbles jump after a call. */
  private called = 0;

  private boats: Sprite[] = [];
  private birds: Sprite[] = [];

  build() {
    this.backdrop('meadow');
    this.boats = [0, 1].map(() => this.sprite('boat'));
    this.birds = [0, 1, 2].map(() => this.sprite('core/bird'));
    this.under = this.shadow(34);
    this.places = (['bread', 'fish'] as const).map((food) => this.place(this.sprite('basket', 0, 0, FOOD[food] + 1), PLACES[food].x, PLACES[food].y));
    this.groups = this.state.groups.map(({ x, y }, i) => {
      const bubble = this.scene.add.graphics().setDepth(700);
      bubble.fillStyle(0x160906).fillRect(-39, -30, 78, 60).fillTriangle(-14, 28, 14, 28, 0, 48);
      bubble.fillStyle(0xffffff).fillRect(-35, -26, 70, 52).fillTriangle(-9, 26, 9, 26, 0, 41);
      return { people: this.place(this.sprite('group', 0, 0, (i % 4) * 2), x, y + 8), bubble, wish: this.sprite('food').setOrigin(0.5).setDepth(701), happy: 0 };
    });
    this.helper = this.sprite('core/man');
    this.held = this.sprite('food').setOrigin(0.5);
    this.standing = Array.from({ length: settings.baskets }, () => this.sprite('full'));
    this.stack = Array.from({ length: settings.carry }, () => this.sprite('full'));
    this.store = Array.from({ length: settings.baskets }, (_, i) => this.place(this.sprite('full'), 52 + (i % 3) * 44, 318 + Math.floor(i / 3) * 40));
    this.counter = bigWord(this.scene, 480, 40, '').setDepth(885);
  }

  get hero() {
    return this.helper;
  }

  update(seconds: number) {
    const { helper, food, groups, phase, baskets, carried, brought, story, help, done } = this.state;
    this.called = Math.max(0, this.called - seconds);
    // Fishing boats sail on the lake, and birds fly over the hills.
    this.boats.forEach((boat, i) => {
      const trip = (this.clock * (0.011 + i * 0.004) + 0.2 + i * 0.75) % 2;
      this.place(boat, 60 + (trip < 1 ? trip : 2 - trip) * 820, 182 + i * 12 + Math.round(Math.sin(this.clock * 1.6 + i)) * 2, -800 + i).setFlipX(trip >= 1).setFrame(Math.floor(this.clock * 1.5 + i) % 2);
    });
    this.birds.forEach((bird, i) => this.place(bird, ((this.clock * 38 + i * 44) % 1300) - 100, 96 + (i % 2) * 18 + Math.sin(this.clock * 1.5 + i) * 6, -790).setFrame(Math.floor(this.clock * 7 + i) % 3));
    this.place(this.helper, helper.x, helper.y);
    this.under.setPosition(helper.x, helper.y - 2);
    this.animate(this.helper, helper.moving && !story, helper.facing, 11);
    if (food || carried) this.helper.setFrame(helper.moving ? this.helper.frame.name : 9);
    const step = helper.moving ? (Math.round(this.clock * 9) % 2) * 2 : 0;
    this.held.setVisible(food !== null);
    if (food) this.place(this.held, helper.x, helper.y - 84 - step, helper.y + 1).setFrame(FOOD[food]);

    groups.forEach((group, i) => {
      const { people, bubble, wish } = this.groups[i];
      this.groups[i].happy = Math.max(0, this.groups[i].happy - seconds);
      const cheer = this.groups[i].happy > 0 || done;
      const hop = cheer ? Math.round(Math.abs(Math.sin(this.clock * 6 + i)) * 4) * 2 : 0;
      people.setFrame((i % 4) * 2 + (cheer ? 1 : 0)).setY(group.y + 8 - hop);
      const jump = this.called > 0 || help ? Math.abs(Math.sin(this.clock * 9)) * 12 : Math.sin(this.clock * 3 + i) * 3;
      const y = Math.round(group.y - 108 - jump);
      bubble.setVisible(group.wish !== null).setPosition(group.x, y);
      wish.setVisible(group.wish !== null).setPosition(group.x, y);
      if (group.wish) wish.setFrame(FOOD[group.wish]);
    });

    const collecting = phase === 'collect';
    this.places.forEach((sprite) => sprite.setVisible(!collecting));
    this.standing.forEach((sprite, i) => {
      const basket = baskets[i];
      sprite.setVisible(Boolean(basket));
      if (basket) this.place(sprite, basket.x, basket.y - (this.called > 0 || help ? Math.abs(Math.sin(this.clock * 9 + i)) * 10 : 0), basket.y);
    });
    this.stack.forEach((sprite, i) => this.place(sprite.setVisible(i < carried), helper.x, helper.y - 66 - i * 28 - step, helper.y + 1 + i));
    this.store.forEach((sprite, i) => sprite.setVisible(i < brought));
    this.counter.setVisible(collecting).setText(this.t('baskets', { count: brought, all: settings.baskets }));
    if (help && collecting && carried) this.store.forEach((sprite) => sprite.setAlpha(this.glow));
    else this.store.forEach((sprite) => sprite.setAlpha(1));
  }

  onEvent(event: GameEvent) {
    if (event.sound === 'success') {
      const group = this.state.groups.findIndex(({ x }) => x === event.x);
      if (group >= 0) this.groups[group].happy = 2.2;
    }
    if (event.type !== 'call') return;
    this.called = 1.4;
    const ring = this.scene.add.circle(event.x, event.y, 16).setStrokeStyle(4, 0xffffff).setDepth(895);
    this.scene.tweens.add({ targets: ring, scale: 9, alpha: 0, duration: 600, onComplete: () => ring.destroy() });
  }
}

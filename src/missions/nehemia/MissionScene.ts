import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { CARTS, PARTS, openPart, partX, type NehemiaState } from './logic.ts';
import settings from './settings.json';

const GROUND = 456;
/** The lowest row of stones is there from the beginning. */
const BASE = 380;
const LAYER = 34;
const HELPERS = ['harvester', 'woman', 'harvester2', 'shepherd', 'man'];
const ENEMIES = ['soldier', 'soldier', 'soldier'];

export class MissionScene extends MissionView<NehemiaState> {
  readonly storyY = 116;
  private nehemiah!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private stones: Phaser.GameObjects.Image[] = [];
  private wall: Phaser.GameObjects.Image[][] = [];
  private helpers: { sprite: Sprite; spear: Phaser.GameObjects.Image; x: number; home: number }[] = [];
  private enemies: Sprite[] = [];
  private blower!: Sprite;
  private horn!: Phaser.GameObjects.Image;
  private sign!: Phaser.GameObjects.Image;
  private arrow!: Phaser.GameObjects.Image;
  private call!: Phaser.GameObjects.Arc;
  private dusk!: Phaser.GameObjects.Rectangle;
  private evening = 0;
  private come = 0;
  private where = 0;
  private counter!: Phaser.GameObjects.Text;

  build() {
    const image = (name: string, depth: number) => this.scene.add.image(0, 0, this.key(name)).setScale(2).setOrigin(0.5, 1).setDepth(depth);
    this.backdrop('city');
    this.wall = Array.from({ length: PARTS }, (_, part) =>
      Array.from({ length: settings.layers }, (_, layer) => this.sprite('blocks', partX(part), BASE - layer * LAYER, (part + layer) % 3).setDepth(-700)),
    );
    this.enemies = ENEMIES.map((look) => this.sprite(`core/${look}`).setTint(0xa87f9c).setVisible(false));
    this.scene.add.image(480, 540, this.key('front')).setScale(2).setOrigin(0.5, 1).setDepth(-690);
    CARTS.forEach((x) => image('cart', GROUND - 20).setPosition(x, GROUND - 14));
    this.helpers = HELPERS.map((look, i) => ({ sprite: this.sprite(`core/${look}`), spear: image('spear', 0), x: 200 + i * 140, home: 200 + i * 140 }));
    this.blower = this.sprite('core/servant');
    this.horn = image('horn', 0).setOrigin(0, 0.5);
    this.under = this.shadow(36);
    this.nehemiah = this.sprite('core/nehemiah');
    this.stones = Array.from({ length: settings.carry }, () => image('stone', 0));
    this.sign = image('danger', 850);
    this.arrow = image('arrow', 850);
    this.call = this.scene.add.circle(0, 420, 60).setStrokeStyle(6, 0xf6cf55).setDepth(845);
    this.dusk = this.scene.add.rectangle(480, 270, 960, 540, 0x26205a, 0).setDepth(840);
    this.counter = bigWord(this.scene, 480, 34, '').setDepth(880);
  }

  get hero() {
    return this.nehemiah;
  }

  update(seconds: number) {
    const { nehemiah, carried, wall, day, enemies, guard, story, done } = this.state;
    this.counter.setText(this.t('counter', { day }));
    this.wall.forEach((layers, part) => layers.forEach((block, layer) => block.setVisible(layer < wall[part])));

    this.place(this.nehemiah, nehemiah.x, GROUND + 24);
    this.under.setPosition(nehemiah.x, GROUND + 22);
    this.animate(this.nehemiah, nehemiah.moving && !story, nehemiah.facing, 12);
    this.stones.forEach((stone, i) => stone.setVisible(i < carried).setPosition(Math.round(nehemiah.x), GROUND - 38 - i * 24).setDepth(GROUND + 25));
    // The man with the horn is always beside Nehemiah.
    const behind = nehemiah.x - nehemiah.facing * 44;
    this.place(this.blower, behind, GROUND + 16);
    this.animate(this.blower, nehemiah.moving && !story, nehemiah.facing, 12);
    if (guard) this.blower.setFrame(10);
    this.horn.setVisible(Boolean(guard)).setPosition(Math.round(behind + nehemiah.facing * 14), GROUND - 28).setFlipX(nehemiah.facing < 0).setOrigin(nehemiah.facing < 0 ? 1 : 0, 0.5).setDepth(GROUND + 17);
    this.call.setVisible(Boolean(guard) && guard!.left > settings.guardSeconds - 1.4).setPosition(guard?.x ?? 0, 420).setScale(0.8 + ((this.clock * 1.4) % 1) * 2).setAlpha(1 - ((this.clock * 1.4) % 1));

    this.people(seconds);
    // Enemies come down from the hill to the low part of the wall. They go away when they see the people there.
    if (enemies) this.where = enemies.part;
    const goal = enemies ? (guard?.helped && guard.left < settings.guardSeconds - 1.2 ? 0.3 : 1) : 0;
    this.come += Math.sign(goal - this.come) * Math.min(Math.abs(goal - this.come), (seconds / settings.comeSeconds) * (goal < this.come ? 4 : 1.6));
    this.enemies.forEach((sprite, i) => {
      const x = partX(this.where) + (i - 1) * 40;
      const side = this.where < PARTS / 2 ? -1 : 1;
      this.place(sprite, x + side * (1 - this.come) * 260, 232 + this.come * 100 + (i % 2) * 6, -800 + i).setVisible(this.come > 0.02);
      this.animate(sprite, Math.abs(goal - this.come) > 0.01, goal < this.come ? side : -side, 8);
    });
    const alarm = Boolean(enemies) && !guard;
    this.sign.setVisible(alarm).setPosition(partX(this.where), 236 + Math.round(this.glow * 3) * 2);
    // Where the next stone can go.
    this.arrow.setVisible(!alarm && !guard && carried > 0 && !done && !story);
    const part = openPart(this.state);
    this.arrow.setPosition(partX(part), BASE - wall[part] * LAYER - 6 - Math.round(this.glow * 3) * 2);

    this.evening = Math.max(0, this.evening - seconds * 0.25);
    this.dusk.setFillStyle(0x26205a, this.evening);
  }

  private people(seconds: number) {
    const { guard, enemies, story, done } = this.state;
    this.helpers.forEach((helper, i) => {
      const goal = guard ? guard.x + (i - 2) * 46 + (i < 2 ? -20 : 20) : helper.home;
      const left = goal - helper.x;
      const moving = Math.abs(left) > 4 && !story;
      if (moving) helper.x += Math.sign(left) * Math.min(Math.abs(left), 330 * seconds);
      const { sprite, spear } = helper;
      this.place(sprite, helper.x, GROUND - 26 + (i % 2) * 6);
      if (moving) this.animate(sprite, true, Math.sign(left), 12);
      else if (done) sprite.setFrame(Math.floor(this.clock * 3 + i) % 2 ? 9 : 0);
      else if (guard || enemies) sprite.setFrame(0);
      // They carry on with the wall: bend down, lift, bend down.
      else sprite.setFrame(6 + (Math.floor(this.clock * 1.6 + i * 0.7) % 3)).setFlipX(i % 2 === 0);
      spear.setVisible(Boolean(guard)).setPosition(Math.round(helper.x + 18), sprite.y).setDepth(sprite.depth + 1);
    });
    if (done) this.nehemiah.setFrame(Math.floor(this.clock * 3) % 2 ? 9 : 0);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'laid') this.scene.cameras.main.shake(80, 0.003);
    // A row of the wall is finished: evening comes, and a new day.
    if (event.type === 'laid' && this.state.placed % PARTS === 0 && !this.state.done) this.evening = 0.55;
    if (event.type === 'enemies') this.scene.cameras.main.shake(240, 0.004);
  }
}

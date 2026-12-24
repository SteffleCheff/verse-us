import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { CART, GROUND, matches, type NehemiaState } from './logic.ts';
import settings from './settings.json';

const WALL_TOP = 206;
const HELPERS = ['harvester', 'woman', 'harvester2', 'shepherd'];

export class MissionScene extends MissionView<NehemiaState> {
  private builder!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private stone!: Sprite;
  private gaps: { hole: Sprite; stone: Sprite; mark: Sprite }[] = [];
  private helpers: { sprite: Sprite; x: number; home: number }[] = [];
  private guards: { sprite: Sprite; spear: Phaser.GameObjects.Image; home: number }[] = [];
  private nehemiah!: Sprite;
  private blower!: Sprite;
  private horn!: Phaser.GameObjects.Image;
  private fox!: Sprite;
  private dusk!: Phaser.GameObjects.Rectangle;
  private stars: Phaser.GameObjects.Rectangle[] = [];
  private evening = 0;
  private counter!: Phaser.GameObjects.Text;
  private call!: Phaser.GameObjects.Arc;

  build() {
    this.backdrop('wall');
    this.dusk = this.scene.add.rectangle(480, 270, 960, 540, 0x26205a, 0).setDepth(840);
    this.stars = Array.from({ length: 26 }, (_, i) => this.scene.add.rectangle((i * 137) % 960, 14 + ((i * 53) % 110), 4, 4, 0xfff6d0, 0).setDepth(841));
    this.gaps = this.state.gaps.map((gap) => {
      const frame = gap.shape * 4 + gap.turn;
      const make = (name: string, depth: number) => this.sprite(name, gap.x, gap.y, frame).setOrigin(0.5).setDepth(depth);
      return { hole: make('gaps', -800), stone: make('stones', -790).setVisible(false), mark: make('marks', -780).setVisible(false) };
    });
    this.guards = [150, 480, 790].map((home) => ({ home, sprite: this.sprite('core/soldier'), spear: this.scene.add.image(0, 0, this.key('spear')).setScale(2).setOrigin(0.5, 1) }));
    this.helpers = HELPERS.map((look, i) => ({ sprite: this.sprite(`core/${look}`), x: 300 + i * 170, home: 300 + i * 170 }));
    this.scene.add.image(CART - 10, GROUND + 26, this.key('cart')).setScale(2).setOrigin(0.5, 1).setDepth(GROUND + 26);
    this.nehemiah = this.sprite('core/nehemiah');
    this.blower = this.sprite('core/servant');
    this.horn = this.scene.add.image(0, 0, this.key('horn')).setScale(2).setOrigin(0, 0.5);
    this.fox = this.sprite('core/fox');
    this.under = this.shadow(36);
    this.builder = this.sprite('core/man');
    this.stone = this.sprite('stones').setOrigin(0.5);
    this.call = this.scene.add.circle(0, 400, 60).setStrokeStyle(6, 0xf6cf55).setDepth(845);
    this.counter = bigWord(this.scene, 480, 34, '', 40).setDepth(880);
  }

  update(seconds: number) {
    const { builder, stone, gaps, day, help, horn, story, done, placed } = this.state;
    this.counter.setText(this.t('counter', { day }));
    this.place(this.builder, builder.x, GROUND);
    this.under.setPosition(builder.x, GROUND - 2);
    this.animate(this.builder, builder.moving && !story, builder.facing, 11);

    this.stone.setVisible(stone !== null);
    if (stone) {
      const y = stone.carried ? GROUND - 104 + (builder.moving ? Math.round(this.clock * 9) % 2 : 0) * 2 : GROUND - 62;
      this.place(this.stone, stone.carried ? builder.x : CART - 6, y, GROUND + 30).setFrame(stone.shape * 4 + stone.turn);
      if (stone.carried) this.builder.setFrame(builder.moving ? this.builder.frame.name : 9);
    }
    gaps.forEach((gap, i) => {
      const { hole, stone: laid, mark } = this.gaps[i];
      hole.setVisible(!gap.filled);
      laid.setVisible(gap.filled);
      const near = Boolean(stone?.carried) && Math.abs(gap.x - builder.x) < settings.reach;
      const tip = help && stone?.carried && gap.shape === stone.shape;
      mark.setVisible(!gap.filled && horn === null && (near || Boolean(tip))).setAlpha(tip || (stone && matches(gap, stone)) ? this.glow : 0.55);
    });
    this.people(seconds);
    if (done) this.rejoice();

    // Evening comes with every stone; then a new day begins. The last day ends bright.
    this.evening = Math.max(0, this.evening - seconds * (done ? 0.6 : 0.16));
    this.dusk.setAlpha(1).setFillStyle(0x26205a, this.evening);
    this.stars.forEach((star, i) => star.setFillStyle(0xfff6d0, Math.max(0, this.evening * 2.6 - (i % 5) * 0.12)));
    this.fox.setVisible(placed < gaps.length);
    const run = (this.clock * 46) % 1500;
    this.place(this.fox, run - 100, GROUND + 44).setFrame(2 + (Math.floor(this.clock * 8) % 4));
  }

  private people(seconds: number) {
    const { horn, story } = this.state;
    const goTo = (who: { x: number }, goal: number, speed: number) => {
      const left = goal - who.x;
      if (Math.abs(left) < 4 || story) return 0;
      who.x += Math.sign(left) * Math.min(Math.abs(left), speed * seconds);
      return Math.sign(left);
    };
    this.helpers.forEach((helper, i) => {
      const way = goTo(helper, horn === null ? helper.home : horn - 70 + i * 48, 190);
      this.place(helper.sprite, helper.x, 446 + (i % 2) * 8);
      if (way) this.animate(helper.sprite, true, way, 11);
      // They carry on with the wall: bend down, lift, bend down.
      else helper.sprite.setFrame(horn === null ? 6 + (Math.floor(this.clock * 1.6 + i * 0.7) % 3) : 0).setFlipX(horn === null ? i % 2 === 0 : false);
    });
    this.guards.forEach(({ sprite, spear, home }, i) => {
      const x = home + Math.sin(this.clock * 0.35 + i * 2) * 46;
      this.place(sprite, x, WALL_TOP, -850);
      this.animate(sprite, true, Math.cos(this.clock * 0.35 + i * 2) > 0 ? 1 : -1, 4);
      spear.setPosition(Math.round(x + (sprite.flipX ? -16 : 16)), WALL_TOP).setDepth(-849);
    });
    const spot = horn ?? 884;
    this.place(this.nehemiah, spot === 884 ? 884 : spot + 34, 452).setFrame(horn === null ? Math.floor(this.clock) % 2 : 9).setFlipX(true);
    this.place(this.blower, spot === 884 ? 926 : spot + 72, 456).setFrame(horn === null ? 0 : 10).setFlipX(true);
    this.horn.setVisible(horn !== null).setFlipX(true).setOrigin(1, 0.5).setPosition(spot + 62, 410).setDepth(460);
    this.call.setVisible(horn !== null).setPosition(spot, 420).setScale(0.8 + ((this.clock * 1.4) % 1) * 1.6).setAlpha(1 - ((this.clock * 1.4) % 1));
  }

  /** The wall is finished: everybody stands on it, arms up, and hops for joy. */
  private rejoice() {
    const all = [this.builder, ...this.helpers.map(({ sprite }) => sprite), this.nehemiah, this.blower];
    all.forEach((one, i) => {
      const hop = Math.round((Math.abs(Math.sin(this.clock * 5 + i * 1.3)) * 12) / 2) * 2;
      this.place(one, 226 + i * 88, WALL_TOP - hop, -848).setFrame(hop > 4 ? 9 : 0).setFlipX(i % 2 === 1);
    });
    this.under.setVisible(false);
    this.guards.forEach(({ sprite }) => sprite.setFrame(9));
  }

  onEvent(event: GameEvent) {
    if (event.type === 'filled') {
      this.evening = 0.5;
      this.scene.cameras.main.shake(90, 0.003);
    }
    if (event.type === 'turned') this.scene.tweens.add({ targets: this.stone, scale: 2.4, duration: 70, yoyo: true });
    if (event.type === 'wrong') this.scene.tweens.add({ targets: this.stone, angle: 8, duration: 60, yoyo: true, repeat: 2, onComplete: () => this.stone.setAngle(0) });
  }
}

import type Phaser from 'phaser';
import { clamp, type GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { BASKET, PATH, PLACES, SHORE, isHidden, type MosesState } from './logic.ts';
import settings from './settings.json';

export class MissionScene extends MissionView<MosesState> {
  readonly storyY = 116;
  private sister!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private reeds: Sprite[] = [];
  private frontReeds!: Sprite;
  private basket!: Sprite;
  private watchers: { sprite: Sprite; sight: Phaser.GameObjects.Graphics; mark: Phaser.GameObjects.Text }[] = [];
  private eye!: Phaser.GameObjects.Image;
  private gaze!: Phaser.GameObjects.Graphics;
  private breath!: Phaser.GameObjects.Rectangle;
  private arrow!: Phaser.GameObjects.Triangle;
  private surprise!: Phaser.GameObjects.Text;
  private princess!: Sprite;
  private maids: Sprite[] = [];
  private birds: Sprite[] = [];
  private cry!: Phaser.GameObjects.Text;

  private dragonflies: Sprite[] = [];

  build() {
    const { add } = this.scene;
    this.backdrop('bank');
    const word = (text: string) => bigWord(this.scene, 0, 0, text).setDepth(850);
    this.reeds = PLACES.slice(1).map((x) => this.sprite('reeds', x, SHORE + 12).setDepth(SHORE + 12));
    add.sprite(PLACES[0] - 6, SHORE + 12, 'core/bush').setScale(2).setOrigin(0.5, 1).setDepth(SHORE + 12);
    this.basket = this.sprite('basket', BASKET.x, BASKET.y).setDepth(BASKET.y);
    this.frontReeds = this.sprite('front-reeds', BASKET.x - 4, BASKET.y + 26).setDepth(BASKET.y + 20);
    this.watchers = this.state.watchers.map(({ look }) => ({ sprite: this.sprite(`core/${look}`), sight: add.graphics().setDepth(300), mark: word('?') }));
    this.gaze = add.graphics().setDepth(820);
    this.eye = add.image(0, 0, this.key('eye')).setScale(2).setDepth(851);
    this.under = this.shadow(32);
    this.sister = this.sprite('core/sister');
    this.breath = add.rectangle(0, 0, 0, 7, 0x4ec9f2).setStrokeStyle(2, 0x160906).setOrigin(0, 0.5).setDepth(840);
    // She is hard to see among the reeds, so an arrow shows where she is.
    this.arrow = add.triangle(0, 0, 0, 0, 20, 0, 10, 14, 0xfcda4f).setStrokeStyle(3, 0x160906).setDepth(849);
    this.surprise = word('!').setAlpha(0);
    this.princess = this.sprite('core/princess').setVisible(false);
    this.maids = [0, 1].map(() => this.sprite('core/woman').setVisible(false));
    this.birds = [0, 1].map(() => this.sprite('core/bird').setDepth(-400));
    this.dragonflies = [0, 1, 2].map(() => this.sprite('dragonfly'));
    this.cry = word('');
  }

  get hero() {
    return this.sister;
  }

  update() {
    const { sister, looking, looked, story, arrival } = this.state;
    const hidden = isHidden(sister.x);
    this.place(this.sister, sister.x, SHORE + (hidden && !sister.moving ? 4 : 0));
    this.under.setPosition(sister.x, SHORE - 2);
    this.animate(this.sister, sister.moving && !story, sister.facing, sister.running ? 14 : 8);
    if (hidden && !sister.moving && looking <= 0 && arrival === null) this.sister.setFrame(11);
    const sway = Math.floor(this.clock * 1.3);
    this.reeds.forEach((reed, i) => reed.setFrame((sway + i) % 2));
    this.frontReeds.setFrame(sway % 2);

    const searchOver = arrival !== null;
    this.watchers.forEach(({ sprite, sight, mark }, i) => {
      sight.setVisible(!searchOver);
      const watcher = this.state.watchers[i];
      this.place(sprite, watcher.x, PATH);
      this.animate(sprite, watcher.mode === 'walking' && !story, watcher.facing, 7);
      mark.setPosition(watcher.x, PATH - 88).setVisible(watcher.mode === 'warn' && !searchOver);
      sight.clear();
      if (watcher.mode !== 'watching') return;
      // The light patch shows exactly where someone looks.
      const wide = settings.sightWidth;
      sight.fillStyle(0xfff0a0, 0.42).beginPath().moveTo(watcher.x - 12, PATH - 40).lineTo(watcher.x + 12, PATH - 40).lineTo(watcher.x + wide, SHORE + 14).lineTo(watcher.x - wide, SHORE + 14).closePath().fillPath();
      sight.lineStyle(3, 0xf6cf55, 0.9).lineBetween(watcher.x - wide, SHORE + 14, watcher.x + wide, SHORE + 14);
    });

    this.eye.setVisible(!looked || looking > 0).setPosition(sister.x, SHORE - 92 + Math.sin(this.clock * 4) * 3);
    this.arrow.setVisible(!this.eye.visible && arrival === null).setPosition(sister.x, SHORE - 90 + Math.sin(this.clock * 4) * 3);
    this.gaze.clear();
    if (looking > 0) {
      this.sister.setFrame(9).setFlipX(false);
      this.gaze.lineStyle(4, 0xffffff, 0.8);
      const [fx, fy] = [sister.x + 20, SHORE - 56];
      for (let part = (this.clock * 2) % 0.1; part < 1; part += 0.1) {
        const [tx, ty] = [BASKET.x - 40, BASKET.y - 28];
        this.gaze.lineBetween(fx + (tx - fx) * part, fy + (ty - fy) * part, fx + (tx - fx) * (part + 0.045), fy + (ty - fy) * (part + 0.045));
      }
    }
    this.breath.setVisible(sister.breath < 0.98 && arrival === null).setPosition(sister.x - 24, SHORE + 22).setSize(48 * sister.breath, 7);
    this.birds.forEach((bird, i) => this.place(bird, ((this.clock * (44 + i * 13) + i * 500) % 1100) - 60, 66 + i * 26 + Math.sin(this.clock * 1.4 + i) * 8, -400).setFrame(Math.floor(this.clock * 7 + i) % 3));
    // Dragonflies hover, then dart to the next place.
    this.dragonflies.forEach((fly, i) => {
      const time = this.clock * 0.35 + i * 1.7;
      const spot = (n: number) => 120 + ((n * 277 + i * 190) % 620);
      const part = clamp((time % 1) * 4, 0, 1);
      const [from, to] = [spot(Math.floor(time)), spot(Math.floor(time) + 1)];
      this.place(fly, from + (to - from) * part, 434 + i * 14 + Math.sin(this.clock * 3 + i) * 6, 500).setFrame(Math.floor(this.clock * 18) % 2).setFlipX(to < from);
    });
    this.showPrincess();
  }

  /** Pharaoh's daughter comes to the river, sees the basket and opens it. The baby cries. */
  private showPrincess() {
    const { arrival, done } = this.state;
    const time = arrival ?? 0;
    const way = Math.min(1, time / 3.4);
    const walking = arrival !== null && way < 1;
    this.princess.setVisible(arrival !== null);
    this.place(this.princess, 1010 - way * 140, 402 + way * 10);
    this.animate(this.princess, walking, way < 1 ? -1 : 1, 7);
    if (time > 4.4) this.princess.setFrame(time < 5 ? 6 : 7);
    this.maids.forEach((maid, i) => {
      maid.setVisible(arrival !== null);
      this.place(maid, 1060 + i * 44 - way * 120, 372 + i * 12);
      this.animate(maid, walking, -1, 7);
    });
    const open = time > 5.2;
    this.basket.setFrame(open ? 1 : 0);
    this.cry.setVisible(open && !done).setText(this.t('cry')).setPosition(BASKET.x - 60, BASKET.y - 66 + Math.sin(this.clock * 6) * 3);
  }

  onEvent(event: GameEvent) {
    if (event.type !== 'seen') return;
    this.surprise.setPosition(event.x!, event.y!).setAlpha(1);
    this.scene.tweens.add({ targets: this.surprise, y: event.y! - 30, alpha: 0, duration: 700, delay: 200 });
  }
}

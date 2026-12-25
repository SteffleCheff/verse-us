import type Phaser from 'phaser';
import { clamp, type GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { BASKET, FAR, HOME, PRINCESS, blocked, sightAt, type MosesState } from './logic.ts';

const PEOPLE = ['core/woman', 'core/harvester', 'core/servant'];
const TIPTOE = 10;

export class MissionScene extends MissionView<MosesState> {
  readonly storyY = 92;
  private sister!: Sprite;
  private mother!: Sprite;
  private princess!: Sprite;
  private maids: Sprite[] = [];
  private shadows: Phaser.GameObjects.Ellipse[] = [];
  private basket!: Sprite;
  private frontReeds!: Sprite;
  private reeds!: Sprite;
  private walker!: Sprite;
  private flock: Sprite[] = [];
  private look!: Phaser.GameObjects.Graphics;
  private eye!: Phaser.GameObjects.Image;
  private cry!: Phaser.GameObjects.Text;
  private birds: Sprite[] = [];
  private dragonflies: Sprite[] = [];
  private clapping = 0;

  build() {
    const { add } = this.scene;
    this.backdrop('bank');
    add.image(HOME.x - 50, HOME.y - 16, 'core/house').setScale(2).setOrigin(0.5, 1).setDepth(HOME.y - 20);
    this.basket = this.sprite('basket', BASKET.x, BASKET.y).setDepth(BASKET.y);
    this.frontReeds = this.sprite('front-reeds', BASKET.x - 4, BASKET.y + 26).setDepth(BASKET.y + 20);
    this.reeds = this.sprite('reeds').setVisible(false);
    this.walker = this.sprite('core/woman').setVisible(false);
    this.flock = [0, 1, 2].map(() => this.sprite('core/bird').setVisible(false));
    this.shadows = [0, 1, 2].map(() => this.shadow(32));
    this.look = add.graphics().setDepth(820);
    this.eye = add.image(0, 0, this.key('eye')).setScale(2).setDepth(851);
    this.princess = this.sprite('core/princess').setVisible(false);
    this.maids = [0, 1].map(() => this.sprite('core/woman').setVisible(false));
    this.mother = this.sprite('core/ruth');
    this.sister = this.sprite('core/sister');
    this.birds = [0, 1].map(() => this.sprite('core/bird').setDepth(-400));
    this.dragonflies = [0, 1, 2].map(() => this.sprite('dragonfly'));
    this.cry = bigWord(this.scene, 0, 0, this.t('cry')).setDepth(850);
  }

  get hero() {
    return this.sister;
  }

  update(seconds: number) {
    const { sister, mother, phase, story, tiptoe } = this.state;
    this.clapping = Math.max(0, this.clapping - seconds);
    this.place(this.sister, sister.x, sister.y - (tiptoe ? TIPTOE : 0), sister.y);
    this.animate(this.sister, sister.moving && !story, sister.facing, 10);
    if (tiptoe) this.sister.setFrame(9);
    if (this.clapping) this.sister.setFrame(Math.floor(this.clapping * 12) % 2 ? 8 : 10);
    this.place(this.mother, mother.x, mother.y);
    this.animate(this.mother, mother.moving && !story, mother.facing, 10);
    this.shadows[0].setPosition(sister.x, sister.y - 2);
    this.shadows[1].setPosition(mother.x, mother.y - 2);

    const sway = Math.floor(this.clock * 1.3);
    this.frontReeds.setFrame(sway % 2);
    this.showBlocker(sway);
    this.showLook();
    this.showPrincess();
    const crying = (phase === 'watch' && blocked(this.state) && !story) || (phase === 'found' && this.state.arrival > 5) || phase === 'ask';
    this.basket.setFrame(crying || phase === 'fetch' ? 1 : 0);
    this.cry.setVisible(crying && phase !== 'watch').setPosition(this.basket.x - 70, this.basket.y - 60 + Math.sin(this.clock * 6) * 3);

    this.birds.forEach((bird, i) => this.place(bird, ((this.clock * (44 + i * 13) + i * 500) % 1100) - 60, 66 + i * 26 + Math.sin(this.clock * 1.4 + i) * 8, -400).setFrame(Math.floor(this.clock * 7 + i) % 3));
    // Dragonflies hover, then dart to the next place.
    this.dragonflies.forEach((fly, i) => {
      const time = this.clock * 0.35 + i * 1.7;
      const spot = (n: number) => 120 + ((n * 277 + i * 190) % 720);
      const part = clamp((time % 1) * 4, 0, 1);
      const [from, to] = [spot(Math.floor(time)), spot(Math.floor(time) + 1)];
      this.place(fly, from + (to - from) * part, 450 + i * 14 + Math.sin(this.clock * 3 + i) * 6, 500).setFrame(Math.floor(this.clock * 18) % 2).setFlipX(to < from);
    });
  }

  private showBlocker(sway: number) {
    const { blocker, story } = this.state;
    this.reeds.setVisible(blocker?.kind === 'reeds');
    this.walker.setVisible(blocker?.kind === 'person' || blocker?.kind === 'cow');
    this.flock.forEach((bird) => bird.setVisible(blocker?.kind === 'birds'));
    this.shadows[2].setVisible(this.walker.visible);
    if (!blocker) return;
    const { kind, number, x, y, facing, mode } = blocker;
    if (kind === 'reeds') this.place(this.reeds, x, y).setFrame(sway % 2);
    else if (kind === 'birds')
      this.flock.forEach((bird, i) => {
        const standing = mode === 'standing';
        this.place(bird, x + (i - 1) * 24, y - (standing ? (i % 2) * 6 : 70 + i * 16), y).setFlipX(facing < 0).setFrame(standing ? 0 : Math.floor(this.clock * 10 + i) % 3);
      });
    else {
      this.shadows[2].setPosition(x, y - 2);
      this.place(this.walker, x, y).setTexture(kind === 'cow' ? 'core/cow' : PEOPLE[number % PEOPLE.length]);
      if (kind === 'person') this.animate(this.walker, mode !== 'standing' && !story, facing, 8);
      else this.walker.setFlipX(facing < 0).setFrame(mode === 'standing' ? Math.floor(this.clock * 1.5) % 2 : 2 + (Math.floor(this.clock * 8) % 4));
    }
  }

  /** The line of dots from her eyes to the basket. It ends where something is in the way. */
  private showLook() {
    const { phase, sister, blocker, tiptoe, story } = this.state;
    const watching = phase === 'watch' && !story;
    this.look.clear();
    this.eye.setVisible(watching);
    if (!watching) return;
    const hidden = blocked(this.state);
    this.eye.setPosition(Math.round(sister.x), FAR - 96 + Math.round(Math.sin(this.clock * 4)) * 2 - (tiptoe ? TIPTOE : 0)).setAlpha(hidden ? 0.45 : 1);
    const [fx, fy] = [sister.x, FAR - 46 - (tiptoe ? TIPTOE : 0)];
    const [tx, ty] = hidden ? [sightAt(this.state, blocker!.y), blocker!.y - 34] : [BASKET.x, BASKET.y - 26];
    const steps = Math.floor(Math.hypot(tx - fx, ty - fy) / 18);
    this.look.fillStyle(hidden ? 0xff8f80 : 0xffffff, 0.95);
    for (let i = 1; i < steps; i++) {
      const part = (i + ((this.clock * 2) % 1)) / steps;
      if (part < 1) this.look.fillRect(Math.round((fx + (tx - fx) * part) / 2) * 2, Math.round((fy + (ty - fy) * part) / 2) * 2, 6, 6);
    }
  }

  /** Pharaoh's daughter comes to the river and sends a servant girl for the basket (Exodus 2:5, 6). */
  private showPrincess() {
    const { phase, arrival } = this.state;
    const here = phase !== 'watch';
    const way = Math.min(1, arrival / 3);
    this.princess.setVisible(here);
    this.maids.forEach((maid) => maid.setVisible(here));
    if (!here) return;
    this.place(this.princess, 1010 + (PRINCESS.x - 1010) * way, PRINCESS.y);
    this.animate(this.princess, way < 1, -1, 7);
    this.place(this.maids[1], 1080 + (PRINCESS.x + 100 - 1080) * way, 376);
    this.animate(this.maids[1], way < 1, -1, 7);
    // The girl goes to the water, picks the basket up and brings it to the feet of the princess.
    const there = clamp((arrival - 3) / 0.8, 0, 1);
    const back = clamp((arrival - 4.4) / 0.8, 0, 1);
    const [far, near] = [{ x: BASKET.x + 34, y: 424 }, { x: PRINCESS.x - 66, y: 398 }];
    const from = { x: 1040 + (PRINCESS.x + 50 - 1040) * way, y: 384 };
    // Then she steps back, so that there is room for the sister.
    const away = clamp((arrival - 5.4) / 0.8, 0, 1);
    const x = away ? near.x + (from.x - near.x) * away : back ? far.x + (near.x - far.x) * back : from.x + (far.x - from.x) * there;
    const y = away ? near.y + (from.y - near.y) * away : back ? far.y + (near.y - far.y) * back : from.y + (far.y - from.y) * there;
    this.place(this.maids[0], x, y);
    this.animate(this.maids[0], way < 1 || (there > 0 && there < 1) || (back > 0 && back < 1) || (away > 0 && away < 1), (back > 0 && away < 1) ? 1 : -1, 8);
    if (there === 1 && back === 0) this.maids[0].setFrame(7);
    if (arrival > 4) this.place(this.basket, back < 1 ? x + 34 : near.x + 34, back < 1 ? y - 8 : near.y + 6, back < 1 ? y + 1 : near.y + 1);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'clap') this.clapping = 0.35;
  }
}

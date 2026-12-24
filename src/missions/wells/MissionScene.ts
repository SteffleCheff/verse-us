import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { CELL, COLS, LEFT, ROWS, TOP, at, middle, type WellsState } from './logic.ts';
import settings from './settings.json';

const DAMP = 6;
const HERDERS = ['core/harvester', 'core/shepherd', 'core/man'];

export class MissionScene extends MissionView<WellsState> {
  private valley!: Phaser.GameObjects.Image;
  private cells: Sprite[] = [];
  private digger!: Sprite;
  private aim!: Phaser.GameObjects.Rectangle;
  private isaac!: Sprite;
  private herders: Sprite[] = [];
  private flock: Sprite[] = [];
  private marks: Sprite[][] = [];
  private pool!: Phaser.GameObjects.Rectangle;
  private wave!: Phaser.GameObjects.Rectangle;
  private rim!: Sprite;
  private counter!: Phaser.GameObjects.Text;
  /** Seconds since the water came. */
  private since = 0;

  build() {
    this.valley = this.backdrop('valley-0');
    this.cells = Array.from({ length: COLS * ROWS }, (_, i) => this.sprite('ground', LEFT + (i % COLS) * CELL, TOP + Math.floor(i / COLS) * CELL).setOrigin(0).setDepth(-500));
    this.pool = this.scene.add.rectangle(0, 0, CELL, 0, 0x2f8fe0).setOrigin(0, 1).setDepth(-400);
    this.wave = this.scene.add.rectangle(0, 0, CELL, 4, 0xbfe6ff).setOrigin(0, 0).setDepth(-399);
    this.aim = this.scene.add.rectangle(0, 0, CELL - 6, CELL - 6).setStrokeStyle(4, 0xfff0a0).setDepth(600);
    this.isaac = this.sprite('isaac');
    this.herders = HERDERS.map((look) => this.sprite(look));
    this.flock = [0, 1, 2, 3].map(() => this.sprite('core/sheep'));
    this.digger = this.sprite('digger');
    this.marks = Array.from({ length: 24 }, () => [0, 1, 2].map(() => this.sprite('drop').setOrigin(0.5).setDepth(620)));
    this.rim = this.sprite('well').setDepth(130);
    this.counter = bigWord(this.scene, 480, 34, '').setDepth(880);
  }

  get hero() {
    return this.digger;
  }

  update(seconds: number) {
    const { digger, ground, water, marks, phase, well, help, done, story } = this.state;
    const found = phase !== 'dig';
    this.since = found ? this.since + seconds : 0;
    this.counter.setText(this.t('counter', { count: well + 1, all: settings.stones.length }));
    this.valley.setTexture(this.key(`valley-${well}`));

    this.cells.forEach((cell, i) => {
      const [col, row] = [i % COLS, Math.floor(i / COLS)];
      const kind = ground[i];
      const glints = help && col === water.col && row === water.row;
      cell.setVisible(kind !== 'open').setFrame(kind === 'stone' ? 4 + (i % 2) : glints ? DAMP : (col * 7 + row * 3) % 4);
    });

    const spot = middle(digger);
    const kneel = digger.digging > 0;
    // He is taller than a tunnel, so he bends a little while he stands in one.
    this.place(this.digger, spot.x, spot.y - (found ? Math.min(1, this.since) * (digger.row + 1) * CELL : 0), 610);
    this.animate(this.digger, digger.moving, digger.facing, 12);
    if (kneel) this.digger.setFrame(6 + (Math.floor(this.clock * 14) % 3));
    else if (found) this.digger.setFrame(9);

    const goal = { col: digger.col + digger.dx, row: digger.row + digger.dy };
    const target = middle(goal);
    const what = at(this.state, goal);
    const canDig = goal.col >= 0 && goal.col < COLS && goal.row >= 0 && goal.row < ROWS && what !== 'open';
    this.aim.setVisible(!found && canDig).setPosition(target.x, target.y - CELL / 2).setStrokeStyle(4, what === 'stone' ? 0xe8504a : 0xfff0a0, what === 'stone' ? 0.8 : this.glow);

    this.marks.forEach((drops, i) => {
      const mark = found ? undefined : marks[i];
      drops.forEach((drop, n) => {
        drop.setVisible(Boolean(mark));
        if (!mark) return;
        const { x, y } = middle(mark);
        const here = mark.col === digger.col && mark.row === digger.row;
        const jump = here && n < mark.drops ? Math.abs(Math.sin(this.clock * 5 + n)) * 6 : 0;
        const above = mark.row < 0 ? 92 : here ? 78 : 30;
        drop.setPosition(x + (n - 1) * 17, Math.round(y - above - jump)).setFrame(n < mark.drops ? 1 : 0).setAlpha(here ? 1 : 0.8);
      });
    });

    this.fill(found);
    this.life(found, Boolean(story), done);
  }

  /** The water rises from below and fills the tunnel up to the grass. */
  private fill(found: boolean) {
    const { water, digger } = this.state;
    const deep = (water.row + 1) * CELL;
    const height = found ? Math.min(1, this.since / 1.6) * (deep - 14) : 0;
    const x = LEFT + water.col * CELL;
    // The well goes straight down to the water.
    if (found) for (let row = 0; row <= water.row; row++) if (height > (water.row - row) * CELL) this.cells[row * COLS + water.col].setVisible(false);
    this.pool.setVisible(found).setPosition(x, TOP + deep).setSize(CELL, height);
    this.wave.setVisible(found && height > 4).setPosition(x, TOP + deep - height + Math.round(Math.sin(this.clock * 5)) * 2);
    // The finished well gets its round wall.
    this.rim.setVisible(this.since > 1.6).setPosition(x + CELL / 2, TOP + 6);
    if (found && digger.row >= 0) this.digger.x = x + CELL / 2 + (this.since > 1 ? 58 : 0);
  }

  /** Isaac and his sheep wait on the grass. When there is water, others come too. */
  private life(found: boolean, story: boolean, done: boolean) {
    const { water, well } = this.state;
    const well0 = middle({ col: water.col, row: -1 }).x;
    const side = water.col > COLS / 2 ? -1 : 1;
    this.place(this.isaac, 60, TOP - 6, 100).setFlipX(false).setFrame(found ? 9 : Math.floor(this.clock) % 5 === 0 ? 10 : 0);
    this.flock.forEach((sheep, i) => {
      const drinking = found && well === settings.stones.length - 1;
      const home = 760 + i * 46;
      const goal = drinking ? well0 + (i % 2 ? 1 : -1) * (70 + i * 18) : home;
      const x = home + (goal - home) * Math.min(1, this.since / 2);
      this.place(sheep, x, TOP - 4 - (i % 2) * 8, 90).setFlipX(goal < x || (drinking && x > well0));
      sheep.setFrame(drinking && this.since < 2 ? 2 + (Math.floor(this.clock * 8 + i) % 4) : Math.floor(this.clock * 1.4 + i * 0.6) % 2);
    });
    this.herders.forEach((one, i) => {
      const comes = found && !done && well < settings.stones.length - 1 && this.since > 1.2;
      const goal = well0 + side * (120 + i * 44);
      const start = side > 0 ? 1000 + i * 44 : -40 - i * 44;
      const way = Math.min(1, Math.max(0, (this.since - 1.2) / 1.4));
      this.place(one, start + (goal - start) * way, TOP - 2, 120 + i).setVisible(comes);
      this.animate(one, way < 1, -side, 11);
      if (way >= 1 && story) one.setFrame(Math.floor(this.clock * 2 + i * 0.7) % 2 ? 9 : 0);
    });
  }

  onEvent(event: GameEvent) {
    if (event.type === 'moved') this.scene.cameras.main.flash(500, 230, 220, 190);
    if (event.type !== 'listen') return;
    for (const delay of [0, 160, 320]) {
      const ring = this.scene.add.circle(event.x!, event.y! - 20, 20).setStrokeStyle(4, 0x9fdcff).setDepth(700);
      this.scene.tweens.add({ targets: ring, scale: 6, alpha: 0, delay, duration: 600, onComplete: () => ring.destroy() });
    }
  }
}

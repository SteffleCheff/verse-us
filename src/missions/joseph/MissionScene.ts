import type Phaser from 'phaser';
import { clamp, type GameEvent } from '../../core/game.ts';
import { bigWord, panel } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { LEFT, SHAPES, SIZE, TOP, landing, placesOf, type JosephState } from './logic.ts';
import settings from './settings.json';

const GRANARIES = [[700, 302], [774, 302], [848, 302], [922, 302], [716, 392], [810, 392], [904, 392]];
const GUESTS = [['woman', 700], ['man', 770], ['child', 822], ['harvester2', 880], ['shepherd', 40], ['naomi', 100], ['sister', 146]] as const;
const WAY = 380;

export class MissionScene extends MissionView<JosephState> {
  private cells: Sprite[] = [];
  private falling: Sprite[] = [];
  private ghost: Phaser.GameObjects.Rectangle[] = [];
  private next: Sprite[] = [];
  private board!: ReturnType<typeof panel>;
  private granaries: Sprite[] = [];
  private workers: { sprite: Sprite; sack: Phaser.GameObjects.Image }[] = [];
  private guests: Sprite[] = [];
  private joseph!: Sprite;
  private counter!: Phaser.GameObjects.Text;
  private warning!: Phaser.GameObjects.Text;
  private happy = 0;
  private since = 0;

  build() {
    const { add } = this.scene;
    this.backdrop('store');
    const tile = (depth: number) => this.sprite('goods').setOrigin(0).setDepth(depth).setVisible(false);
    this.cells = this.state.store.flatMap((row, y) => row.map((_, x) => tile(500).setPosition(LEFT + x * SIZE, TOP + y * SIZE)));
    this.falling = [0, 1, 2, 3].map(() => tile(520));
    this.ghost = this.falling.map(() => add.rectangle(0, 0, SIZE - 6, SIZE - 6).setOrigin(0).setStrokeStyle(3, 0xfcda4f, 0.75).setDepth(510));
    this.board = panel(this.scene, 222, 148, 142, 100).setDepth(500);
    this.next = this.falling.map(() => tile(521).setScale(1.4));
    this.granaries = GRANARIES.map(([x, y]) => this.sprite('granary', x, y).setDepth(y));
    this.joseph = this.sprite('joseph');
    this.workers = ['core/servant', 'core/harvester', 'core/servant'].map((look) => ({ sprite: this.sprite(look), sack: add.image(0, 0, this.key('sack')).setScale(2) }));
    this.guests = GUESTS.map(([look]) => this.sprite(`core/${look}`).setVisible(false));
    this.counter = bigWord(this.scene, 480, 34, '', 34).setDepth(880);
    this.warning = bigWord(this.scene, 480, 200, this.t('hint.high'), 28).setDepth(890).setAlpha(0);
  }

  update(seconds: number) {
    const { store, piece, full, clearing, year, next, done, story } = this.state;
    this.since = done ? this.since + seconds : 0;
    this.happy = Math.max(0, this.happy - seconds);
    this.counter.setText(this.t('year', { year: Math.min(year + 1, settings.years), years: settings.years }));

    const shine = full.length > 0 && Math.floor(clearing * 14) % 2 === 0;
    store.flat().forEach((kind, i) => {
      const cell = this.cells[i].setVisible(kind !== null);
      if (kind === null) return;
      cell.setFrame(kind).setTint(0xffffff);
      if (full.includes(Math.floor(i / store[0].length))) cell.setAlpha(shine ? 0.35 : 1);
      else cell.setAlpha(1);
    });
    const active = !full.length && !done;
    const low = placesOf(landing(store, piece));
    placesOf(piece).forEach(([x, y], i) => {
      this.falling[i].setFrame(piece.kind).setPosition(LEFT + x * SIZE, TOP + y * SIZE);
      this.ghost[i].setPosition(LEFT + low[i][0] * SIZE + 3, TOP + low[i][1] * SIZE + 3);
    });
    this.falling.forEach((sprite, i) => sprite.setVisible(active && i < piece.cells.length));
    this.ghost.forEach((box, i) => box.setVisible(active && !story && i < piece.cells.length));

    // The next piece waits beside the storehouse.
    this.board.setVisible(!done);
    const shape = SHAPES[next];
    const size = 19 * 1.4;
    const [wide, high] = [0, 1].map((axis) => (Math.max(...shape.map((cell) => cell[axis])) + 1) * size);
    this.next.forEach((sprite, i) => {
      sprite.setVisible(!done && i < shape.length);
      if (shape[i]) sprite.setFrame(next).setPosition(Math.round(222 - wide / 2 + shape[i][0] * size), Math.round(148 - high / 2 + shape[i][1] * size));
    });

    this.granaries.forEach((granary, i) => granary.setFrame(i < year ? 1 : 0));
    this.place(this.joseph, 266, 330);
    this.joseph.setFrame(this.happy > 0 || (done && Math.floor(this.clock * 3) % 2) ? 9 : 0).setFlipX(false);
    // Helpers bring grain from the field and go back for more.
    this.workers.forEach(({ sprite, sack }, i) => {
      const trip = (this.clock * 0.16 + i / 3) % 1;
      const there = trip < 0.5;
      const x = -30 + (there ? trip : 1 - trip) * 2 * 290;
      this.place(sprite, x, WAY + (there ? 0 : 14)).setVisible(!done);
      this.animate(sprite, true, there ? 1 : -1, 9);
      sack.setVisible(there && !done).setPosition(Math.round(x) + 4, sprite.y - 70).setDepth(sprite.depth + 1);
    });
    this.guests.forEach((guest, i) => {
      const goal = GUESTS[i][1];
      const way = clamp(this.since / 2.6 - (i % 4) * 0.12, 0, 1);
      const from = goal > 480 ? 1010 + i * 40 : -50 - i * 30;
      this.place(guest, from + (goal - from) * way, 404 + (i % 2) * 2, 600 + i).setVisible(done);
      this.animate(guest, way < 1, goal > 480 ? -1 : 1, 9);
      if (way === 1 && Math.floor(this.clock * 2 + i) % 3 === 0) guest.setFrame(9);
    });
  }

  onEvent(event: GameEvent) {
    if (event.type === 'high') {
      this.scene.cameras.main.shake(200, 0.004);
      this.scene.tweens.killTweensOf(this.warning);
      this.warning.setAlpha(1);
      this.scene.tweens.add({ targets: this.warning, alpha: 0, delay: 1500, duration: 400 });
    }
    if (event.type !== 'stored') return;
    this.happy = 1.4;
    // The grain flies to the next storehouse.
    this.state.full.forEach((_, i) => {
      const goal = this.granaries[this.state.year + i];
      if (!goal) return;
      for (let n = 0; n < 4; n++) {
        const sack = this.scene.add.image(LEFT + 60 + n * 60, event.y!, this.key('sack')).setScale(2).setDepth(870);
        this.scene.tweens.add({ targets: sack, x: goal.x, y: goal.y - 80, delay: n * 60, duration: 420, ease: 'Quad.in', onComplete: () => sack.destroy() });
      }
    });
  }
}

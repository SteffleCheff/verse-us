import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { goOn, type GameResult } from '../../core/extras.ts';
import { translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { Ring, pose } from '../../core/ring.ts';
import { save, saved } from '../../core/storage.ts';
import { arrive, drawPanel, label, landscape, leaving, panel, roundButton } from '../../core/ui.ts';

const ANIMALS = ['sheep', 'lion', 'elephant', 'frog', 'donkey', 'rabbit', 'fox', 'gazelle', 'bird', 'cow', 'bear', 'horse'];
const PLACES = 5;
const KEPT = 200;
type Entry = { animal: string; score: number };

/** The best five. Whoever is further down takes the last rows, with the real place. */
function shownPlaces(list: Entry[], mine: Entry[]) {
  const further = mine.map((entry) => list.indexOf(entry)).filter((at) => at >= PLACES).sort((a, b) => a - b);
  return [...list.keys()].slice(0, PLACES - further.length).concat(further);
}


export class Scores extends Phaser.Scene {
  private result!: GameResult;
  /** The points that still need an animal: two when two children played. */
  private waiting: number[] = [];
  private mine: Entry[] = [];
  private ring!: Ring;
  private animals: Phaser.GameObjects.Container[] = [];
  private table = false;
  private own: Phaser.GameObjects.Sprite[] = [];
  private age = 0;

  constructor() {
    super('Scores');
  }

  /** Without points it only shows the table. */
  create(data: { mission: string } & Partial<GameResult>) {
    arrive(this);
    this.result = data as GameResult;
    this.mine = [];
    this.own = [];
    this.age = 0;
    this.waiting = data.together ?? (data.score === undefined ? [] : [data.score]);
    this.table = this.waiting.length === 0;
    audio.loop('menu');
    if (this.table) this.showTable();
    else this.showAnimals();
  }

  private showAnimals() {
    this.children.removeAll(true);
    landscape(this);
    this.ring = new Ring(ANIMALS.length, Math.floor(Math.random() * ANIMALS.length));
    this.animals = ANIMALS.map((animal) => {
      const sprite = this.add.sprite(0, 60, `core/${animal}`).setOrigin(0.5, 1);
      sprite.setScale(Math.floor(200 / Math.max(sprite.width, sprite.height)));
      return this.add.container(0, 0, [panel(this, 0, -20, 300, 260, { cut: 18 }), sprite]);
    });
    panel(this, 480, 66, 640, 64, { cut: 12 });
    const who = this.result.together ? `${this.mine.length + 1}: ` : '';
    label(this, 480, 65, who + translate('scores', 'choose'), 'name', { width: 600, height: 50, size: 42, color: UI.gold });
    roundButton(this, 480, 484, 'a', 24);
  }

  update(time: number, delta: number) {
    this.age += delta / 1000;
    if (this.table) {
      // The own animal jumps for joy, and more when the stick moves.
      this.own.forEach((sprite) => sprite.setY(sprite.getData('y') - Math.abs(Math.sin(time / 160)) * (input.now.x || input.now.y ? 18 : 7)));
      if (leaving(this) || !(input.now.aHit || input.now.bHit) || this.age < 0.6) return;
      audio.play('confirm');
      return goOn(this, this.result, 'scores');
    }
    if (this.ring.update(leaving(this) ? 0 : input.now.x, delta / 1000)) audio.play('turn');
    this.animals.forEach((box, i) => {
      const place = pose(this.ring.offset(i));
      box.setPosition(Math.round(place.x), 290).setScale(place.scale).setDepth(place.depth).setVisible(place.visible).setAlpha(1 - place.shade * 0.5);
      const sprite = box.list[1] as Phaser.GameObjects.Sprite;
      if (i === this.ring.selected && sprite.texture.frameTotal > 6) sprite.setFrame(2 + (Math.floor(time / 130) % 4));
    });
    if (leaving(this) || !input.now.aHit || this.age < 0.6) return;
    this.choose(ANIMALS[this.ring.selected]);
  }

  private choose(animal: string) {
    const { mission } = this.result;
    const mine = { animal, score: this.waiting.shift()! };
    this.mine.push(mine);
    // The sort is stable: with the same points, whoever was first stays in front.
    const list = [...(saved.scores[mission] ?? []), mine].sort((a, b) => b.score - a.score).slice(0, KEPT);
    save({ scores: { ...saved.scores, [mission]: list } });
    audio.play('success');
    this.age = 0;
    this.table = this.waiting.length === 0;
    if (this.table) this.showTable();
    else this.showAnimals();
  }

  private showTable() {
    const { mission } = this.result;
    const list = saved.scores[mission] ?? [];
    this.children.removeAll(true);
    landscape(this);
    const g = this.add.graphics();
    drawPanel(g, 480, 244, 620, 440, { cut: 20 });
    const place = this.mine.length === 1 ? list.indexOf(this.mine[0]) + 1 : 0;
    label(this, 480, 56, translate('scores', place ? 'place' : 'best', { place }), 'name', { width: 580, height: 50, size: 42, color: UI.gold });
    label(this, 480, 94, translate(mission, 'title'), 'text', { width: 580, height: 34, color: UI.soft });
    if (!list.length) label(this, 480, 270, translate('scores', 'empty'), 'name', { width: 520 });
    shownPlaces(list, this.mine).forEach((at, i) => {
      const entry = list[at];
      const y = 146 + i * 66;
      const own = this.mine.includes(entry);
      if (own) drawPanel(g, 480, y, 540, 60, { cut: 10, fill: 0x1b57b5, shadow: false });
      label(this, 250, y, `${at + 1}.`, 'name', { size: 38 });
      const sprite = this.add.sprite(400, y + 25, `core/${entry.animal}`, 0).setOrigin(0.5, 1);
      sprite.setScale(sprite.height > 26 ? 1.5 : 2).setData('y', y + 25);
      if (own) this.own.push(sprite);
      label(this, 650, y, String(entry.score), 'name', { size: 42, color: own ? UI.gold : UI.white });
    });
    roundButton(this, 480, 502, 'a', 20);
  }
}

import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { goOn, type GameResult } from '../../core/extras.ts';
import { translate } from '../../core/i18n.ts';
import { Patient, input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { Ring, pose } from '../../core/ring.ts';
import { save, saved } from '../../core/storage.ts';
import { arrive, drawPanel, label, landscape, leaving, panel, roundButton } from '../../core/ui.ts';

const ANIMALS = ['sheep', 'lion', 'elephant', 'frog', 'donkey', 'rabbit', 'fox', 'gazelle', 'bird', 'cow', 'bear', 'horse'];
const PLACES = 5;
const KEPT = 200;
type Entry = { animal: string; score: number; day?: string };

/** The best five. Whoever is further down takes the last row, with the real place. */
function shownPlaces(list: Entry[], mine: number) {
  const best = [...list.keys()];
  return mine < PLACES ? best.slice(0, PLACES) : [...best.slice(0, PLACES - 1), mine];
}

export class Scores extends Phaser.Scene {
  private result!: GameResult;
  private mine?: Entry;
  private ring!: Ring;
  private animals: Phaser.GameObjects.Container[] = [];
  private table = false;
  private own?: Phaser.GameObjects.Sprite;
  private patient = new Patient();

  constructor() {
    super('Scores');
  }

  /** Without points it only shows the table. */
  create(data: { mission: string } & Partial<GameResult>) {
    arrive(this);
    this.result = data as GameResult;
    this.mine = this.own = undefined;
    this.patient = new Patient();
    this.table = data.score === undefined;
    audio.loop('menu');
    if (this.table) this.showTable();
    else this.showAnimals();
  }

  private showAnimals() {
    this.children.removeAll(true);
    landscape(this);
    this.ring = new Ring(ANIMALS.length, Math.floor(Math.random() * ANIMALS.length));
    this.animals = ANIMALS.map((animal) => {
      const sprite = this.add.sprite(0, 48, `core/${animal}`).setOrigin(0.5, 1);
      sprite.setScale(4);
      return this.add.container(0, 0, [panel(this, 0, -8, 240, 180, { cut: 18 }), sprite]);
    });
    panel(this, 480, 66, 640, 64, { cut: 12 });
    label(this, 480, 65, translate('scores', 'choose'), 'name', { width: 600, height: 50, color: UI.gold });
    roundButton(this, 480, 484, 'a', 24);
  }

  update(time: number, delta: number) {
    if (this.table) {
      // The own animal jumps for joy, and more when the stick moves.
      this.own?.setY(this.own.getData('y') - Math.round(Math.abs(Math.sin(time / 160)) * (input.now.x || input.now.y ? 9 : 4)) * 2);
      if (leaving(this) || !this.patient.ready(input.now.aHit || input.now.bHit, delta / 1000)) return;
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
    if (leaving(this) || !this.patient.ready(input.now.aHit, delta / 1000)) return;
    this.choose(ANIMALS[this.ring.selected]);
  }

  private choose(animal: string) {
    const { mission, score } = this.result;
    const mine = { animal, score, day: new Date().toDateString() };
    this.mine = mine;
    // The sort is stable: with the same points, whoever was first stays in front.
    const list = [...(saved.scores[mission] ?? []), mine].sort((a, b) => b.score - a.score).slice(0, KEPT);
    save({ scores: { ...saved.scores, [mission]: list } });
    audio.play('success');
    this.patient = new Patient();
    this.table = true;
    this.showTable();
  }

  private showTable() {
    const { mission } = this.result;
    const list = saved.scores[mission] ?? [];
    this.children.removeAll(true);
    landscape(this);
    const g = this.add.graphics();
    drawPanel(g, 480, 244, 620, 440, { cut: 20 });
    const place = this.mine ? list.indexOf(this.mine) + 1 : 0;
    // Whoever is far down in the long list may still be one of the best of this day.
    const today = this.mine ? list.filter(({ day }) => day === this.mine!.day).indexOf(this.mine) + 1 : 0;
    label(this, 480, 56, translate('scores', !place ? 'best' : today < place ? 'today' : 'place', { place, today }), 'name', { width: 580, height: 50, color: UI.gold });
    label(this, 480, 94, translate(mission, 'title'), 'text', { width: 580, height: 34, color: UI.soft });
    if (!list.length) label(this, 480, 270, translate('scores', 'empty'), 'name', { width: 520 });
    shownPlaces(list, place - 1).forEach((at, i) => {
      const entry = list[at];
      const y = 146 + i * 66;
      const own = entry === this.mine;
      if (own) drawPanel(g, 480, y, 540, 60, { cut: 10, fill: 0x1b57b5, shadow: false });
      label(this, 250, y, `${at + 1}.`, 'name');
      const sprite = this.add.sprite(400, y + 25, `core/${entry.animal}`, 0).setOrigin(0.5, 1);
      sprite.setScale(2).setData('y', y + 25);
      if (own) this.own = sprite;
      label(this, 650, y, String(entry.score), 'name', { color: own ? UI.gold : UI.white });
    });
    roundButton(this, 480, 502, 'a', 20);
  }
}

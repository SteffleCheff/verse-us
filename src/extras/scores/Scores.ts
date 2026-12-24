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

const listOf = (mission: string) => saved.scores[mission] ?? [];
export const isGood = ({ mission, score }: GameResult) => listOf(mission).length < PLACES || score > listOf(mission)[PLACES - 1].score;

export class Scores extends Phaser.Scene {
  private result!: GameResult;
  private ring!: Ring;
  private animals: Phaser.GameObjects.Container[] = [];
  private table = false;
  private own?: Phaser.GameObjects.Sprite;
  private age = 0;

  constructor() {
    super('Scores');
  }

  create(data: GameResult) {
    arrive(this);
    this.result = data;
    this.table = false;
    this.own = undefined;
    this.age = 0;
    landscape(this);
    this.ring = new Ring(ANIMALS.length, Math.floor(Math.random() * ANIMALS.length));
    this.animals = ANIMALS.map((animal) => {
      const sprite = this.add.sprite(0, 60, `core/${animal}`).setOrigin(0.5, 1);
      sprite.setScale(Math.floor(200 / Math.max(sprite.width, sprite.height)));
      return this.add.container(0, 0, [panel(this, 0, -20, 300, 260, { cut: 18 }), sprite]);
    });
    panel(this, 480, 66, 640, 64, { cut: 12 });
    label(this, 480, 65, translate('scores', 'choose'), 'name', { width: 600, height: 50, size: 42, color: UI.gold });
    roundButton(this, 480, 484, 'a', 24);
    audio.loop('menu');
  }

  update(time: number, delta: number) {
    this.age += delta / 1000;
    if (this.table) {
      // The own animal jumps for joy, and more when the stick moves.
      if (this.own) this.own.y = this.own.getData('y') - Math.abs(Math.sin(time / 160)) * (input.now.x || input.now.y ? 18 : 7);
      if (leaving(this) || !input.now.aHit || this.age < 0.6) return;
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
    const { mission, score } = this.result;
    const mine = { animal, score };
    const list = [...listOf(mission), mine].sort((a, b) => b.score - a.score).slice(0, PLACES);
    save({ scores: { ...saved.scores, [mission]: list } });
    audio.play('success');
    this.table = true;
    this.age = 0;
    this.children.removeAll(true);
    landscape(this);
    const g = this.add.graphics();
    drawPanel(g, 480, 244, 620, 440, { cut: 20 });
    label(this, 480, 56, translate('scores', 'best'), 'name', { width: 580, height: 50, size: 42, color: UI.gold });
    label(this, 480, 94, translate(mission, 'title'), 'text', { width: 580, height: 34, color: UI.soft });
    list.forEach((entry, i) => {
      const y = 146 + i * 66;
      if (entry === mine) drawPanel(g, 480, y, 540, 60, { cut: 10, fill: 0x1b57b5, shadow: false });
      label(this, 250, y, `${i + 1}.`, 'name', { size: 38 });
      const sprite = this.add.sprite(400, y + 25, `core/${entry.animal}`, 0).setOrigin(0.5, 1);
      sprite.setScale(sprite.height > 26 ? 1.5 : 2).setData('y', y + 25);
      if (entry === mine) this.own = sprite;
      label(this, 650, y, String(entry.score), 'name', { size: 42, color: entry === mine ? UI.gold : UI.white });
    });
    roundButton(this, 480, 502, 'a', 20);
  }
}

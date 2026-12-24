import type Phaser from 'phaser';
import { clamp, type GameEvent } from '../../core/game.ts';
import { bigWord, panel } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { CLUES, DOORS, PEOPLE, type WhoState } from './logic.ts';
import settings from './settings.json';

const STREET = 392;
const LINES = [100, 128, 156];
const LINE_WIDTH = 590;

export class MissionScene extends MissionView<WhoState> {
  private child!: Sprite;
  private cat!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private light!: Phaser.GameObjects.Arc;
  private houses: { shadow: Sprite; door: Phaser.GameObjects.Image; person: Sprite }[] = [];
  private lines: Phaser.GameObjects.Text[] = [];
  private lamps: Phaser.GameObjects.Arc[] = [];
  private picture!: Sprite;
  private round!: Phaser.GameObjects.Text;
  private name!: Phaser.GameObjects.Text;
  private step = 0;

  build() {
    const { add } = this.scene;
    this.backdrop('street');
    const word = (x: number, y: number, size: number, color = '#FFFFFF') => bigWord(this.scene, x, y, '', size, color);
    this.houses = DOORS.map((x) => ({
      shadow: this.sprite('shadows', x - 74, 318).setDepth(-900),
      person: this.sprite('core/noah', x, STREET).setVisible(false),
      door: add.image(x - 22, STREET, this.key('door')).setScale(2).setOrigin(0, 1).setDepth(-700),
    }));
    // The clues float over the street; one more line for every clue.
    panel(this.scene, 480, 112, 760, 132, { alpha: 0.92 }).setDepth(500);
    this.round = word(480, 66, 24, '#F6CF55').setDepth(510);
    this.lines = LINES.map((y) => word(480, y, 28).setDepth(510));
    this.lamps = LINES.map((y) => add.circle(130, y, 8, 0xf6cf55).setStrokeStyle(3, 0x160906).setDepth(510));
    this.picture = this.sprite('pictures', 816, 112).setOrigin(0.5).setDepth(511);
    this.name = word(0, 0, 34, '#F6CF55').setDepth(520);
    this.light = add.circle(0, 0, 90, 0xfcda4f, 0.12).setDepth(300);
    this.under = this.shadow(34);
    this.child = this.sprite('child');
    this.cat = this.sprite('cat');
  }

  update(seconds: number) {
    const { child, houses, clues, open, answer, round, story, tried } = this.state;
    this.place(this.child, child.x, child.y);
    this.under.setPosition(child.x, child.y - 2);
    this.animate(this.child, child.moving && !story, child.facing, 11);
    this.light.setPosition(child.x + child.facing * 14, child.y - 34).setScale(1 + this.glow * 0.06);

    // A cat strolls along the street and sits down now and then.
    const trip = (this.clock * 0.045 + 0.1) % 2;
    const [part, way] = [trip % 1, trip < 1 ? 1 : -1];
    const sits = part > 0.45 && part < 0.62;
    const far = sits ? 0.45 : part < 0.45 ? part : part - 0.17;
    this.place(this.cat, 480 + way * (far * 1300 - 540), 446, 446).setFlipX(way < 0).setFrame(sits ? 4 + (Math.floor(this.clock * 1.5) % 2) : Math.floor(this.clock * 7) % 4);

    this.round.setText(this.t('round', { round: Math.min(round + 1, settings.rounds), rounds: settings.rounds }));
    this.lines.forEach((line, i) => {
      const clue = this.t(`clue.${PEOPLE[answer]}.${i + 1}`);
      line.setVisible(i < clues);
      if (line.text === clue) return;
      line.setFontSize(28).setText(clue);
      // Long translations get smaller, so that the picture on the right stays free.
      if (line.width > LINE_WIDTH) line.setFontSize(Math.floor((28 * LINE_WIDTH) / line.width));
    });
    this.lamps.forEach((lamp, i) => lamp.setFillStyle(i < clues ? 0xf6cf55 : 0x26377e));
    this.picture.setVisible(clues === CLUES).setFrame(answer).setScale(2 + this.glow * 0.1);

    this.step = open ? Math.min(1, this.step + seconds * 4) : 0;
    this.name.setVisible(Boolean(open));
    this.houses.forEach(({ shadow, door, person }, i) => {
      const opened = open?.house === i;
      shadow.setFrame(houses[i]).setVisible(!opened).setX(DOORS[i] - 74 + Math.round(Math.sin(this.clock * 0.9 + i * 1.7) * 3) * 2);
      shadow.setAlpha(tried.includes(i) ? 0.45 : 1);
      door.setDisplaySize(44 * (opened ? 1 - this.step * 0.8 : 1), 84).setTint(tried.includes(i) ? 0x9a8a9a : 0xffffff);
      person.setVisible(opened);
      if (!opened) return;
      // The right one steps out into the street; a wrong one waves from the doorway.
      const out = open.right ? Math.min(1, (settings.openSeconds - open.left) * 2) * 26 : 0;
      this.place(person.setTexture(`core/${PEOPLE[houses[i]]}`), DOORS[i], STREET + out, open.right ? STREET + out : -750);
      person.setFrame(Math.floor(this.clock * 4) % 2 ? 9 : 0).setFlipX(child.x < DOORS[i]);
      this.name.setText(open.right ? this.t(`name.${PEOPLE[houses[i]]}`) : this.t('wrong'));
      const edge = this.name.width / 2 + 10;
      this.name.setPosition(clamp(DOORS[i], edge, 960 - edge), 286);
    });
  }

  onEvent(event: GameEvent) {
    if (event.type === 'clue') {
      const line = this.lines[this.state.clues - 1];
      line.setScale(1.25);
      this.scene.tweens.add({ targets: line, scale: 1, duration: 200 });
    }
    if (event.type === 'round' && this.state.round > 0) this.scene.cameras.main.flash(350, 20, 31, 85);
  }
}

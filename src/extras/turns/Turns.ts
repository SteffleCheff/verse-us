import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import type { GameResult } from '../../core/extras.ts';
import { translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { arrive, drawnStick, go, label, landscape, leaving, panel, roundButton } from '../../core/ui.ts';
import { PERSON } from '../../core/view.ts';

/** turn: 0 nobody waits, 1 and 2 whose turn it is, 3 both are done. */
export const match = { players: 1, turn: 0, results: [] as GameResult[] };

const GROUND = 420;
const HOME = [250, 710];

/** Shows whose turn it is, and at the end what both have reached together. */
export class Turns extends Phaser.Scene {
  private pair: Phaser.GameObjects.Sprite[] = [];
  private stick!: ReturnType<typeof drawnStick>;
  private mission = '';
  private age = 0;

  constructor() {
    super('Turns');
  }

  create(data: { mission: string }) {
    arrive(this);
    this.mission = data.mission;
    this.age = 0;
    landscape(this);
    const { turn } = match;
    const say = (key: string, values?: Record<string, number>) => translate('turns', key, values);
    this.pair = ['core/child', 'core/sister'].map((key, i) => {
      this.add.ellipse(HOME[i], GROUND, 130, 26, UI.dark, 0.3);
      const child = this.add.sprite(HOME[i], GROUND, key).setOrigin(0.5, 1).setScale(6).setFlipX(i === 1);
      const waits = turn < 3 && turn !== i + 1;
      child.setTint(waits ? 0x8090b0 : 0xffffff);
      panel(this, HOME[i], 466, 64, 48, { cut: 8 });
      label(this, HOME[i], 465, String(i + 1), 'name', { russian: false });
      return child;
    });
    panel(this, 480, 84, 760, 104, { cut: 16 });
    this.stick = drawnStick(this, HOME[0] + 100, 330).setScale(2.4);
    if (turn === 3) this.showTogether(say);
    else {
      const [from, to] = turn === 1 ? [480, HOME[0] + 110] : [HOME[0] + 110, HOME[1] - 110];
      if (turn === 2) label(this, 480, 62, say('pass'), 'text', { width: 720, height: 36, color: UI.soft });
      label(this, 480, turn === 1 ? 84 : 102, say(turn === 1 ? 'first' : 'second'), 'name', { width: 720, height: 50, size: 46, color: UI.gold });
      this.stick.setPosition(from, 330);
      this.tweens.add({ targets: this.stick, x: to, duration: 900, delay: 300, ease: 'Sine.inOut' });
      this.tweens.add({ targets: this.stick, y: 260, duration: 450, delay: 300, yoyo: true, ease: 'Sine.out' });
    }
    roundButton(this, 480, 486, 'a', 24);
    audio.loop('menu');
    audio.setMusicLevel(0.7);
    audio.play(turn === 3 ? 'success' : 'turn');
  }

  private showTogether(say: (key: string, values?: Record<string, number>) => string) {
    this.stick.setVisible(false);
    const all = match.results.map(({ stars }) => stars);
    const sum = all[0] + all[1];
    label(this, 480, 84, say('together', { stars: sum }), 'name', { width: 720, height: 50, size: 46, color: UI.gold });
    // The stars of both fly into one row in the middle.
    const owners = [...Array(all[0]).fill(0), ...Array(all[1]).fill(1)] as number[];
    owners.forEach((owner, i) => {
      const star = this.add.image(HOME[owner], 250, 'core/star', 0).setScale(0);
      this.tweens.add({ targets: star, scale: 4, duration: 250, delay: 200 + i * 260, onStart: () => audio.play('star') });
      this.tweens.add({ targets: star, x: 480 + (i - (sum - 1) / 2) * 62, y: 210 + (i % 2) * 14, duration: 500, delay: 450 + i * 260, ease: 'Back.out' });
    });
  }

  update(time: number, delta: number) {
    this.age += delta / 1000;
    const { x, y, aHit } = input.now;
    this.stick.show({ x, y });
    const moving = x !== 0 || y !== 0;
    this.pair.forEach((child, i) => {
      const active = match.turn === 3 || match.turn === i + 1;
      const frames = active && moving ? PERSON.walk : PERSON.stand;
      child.setFrame(frames[Math.floor(time / (active && moving ? 120 : 600)) % frames.length]);
      if (!active) return;
      child.x = HOME[i] + x * 14;
      child.y = GROUND - (match.turn === 3 ? Math.abs(Math.sin(time / 180 + i)) * 26 : y < 0 ? 22 : 0);
      if (x) child.setFlipX(x < 0);
    });
    if (leaving(this) || !aHit || this.age < 0.8) return;
    audio.play('confirm');
    if (match.turn < 3) return go(this, 'Play', { mission: this.mission, skipDemo: match.turn === 2 });
    const [one, two] = match.results;
    match.turn = 0;
    go(this, 'Result', { mission: this.mission, score: one.score + two.score, stars: Math.max(one.stars, two.stars), together: [one.score, two.score], factOnly: true });
  }
}

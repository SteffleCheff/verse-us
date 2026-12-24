import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { ready, type NetState } from './logic.ts';
import settings from './settings.json';

const HERE = 400;
const CREW = ['core/man', 'core/harvester', 'core/shepherd', 'core/servant'];

export class MissionScene extends MissionView<NetState> {
  private sea!: Phaser.GameObjects.Graphics;
  private crew: Sprite[] = [];
  private fish: Sprite[] = [];
  private rocks: Sprite[] = [];
  private ring!: Phaser.GameObjects.Graphics;
  private counter!: Phaser.GameObjects.Text;
  private pull = 0;

  build() {
    this.backdrop('core/background');
    this.sea = this.scene.add.graphics().setDepth(-900);
    this.crew = CREW.map((look) => this.sprite(look));
    this.fish = Array.from({ length: 12 }, (_, i) => this.sprite('core/fish', 0, 0, i % 2));
    this.rocks = this.state.rocks.map(() => this.sprite('core/rock'));
    this.ring = this.scene.add.graphics().setDepth(880);
    this.counter = bigWord(this.scene, 480, 110, '', 40).setDepth(885);
  }

  update(seconds: number) {
    const { phase, boat, aim, shoal, rocks, fish } = this.state;
    this.pull = Math.max(0, this.pull - seconds * 4);
    const shore = HERE + 200 + settings.length - boat.x;
    const bob = Math.sin(this.clock * 2) * 3;
    const g = this.sea.clear();
    g.fillStyle(0x0c7de5).fillRect(0, 220, 960, 320);
    g.fillStyle(0x57b9f2);
    for (let i = 0; i < 40; i++) g.fillRect((((i * 173 - boat.x * 0.9) % 1040) + 1040) % 1040 - 60, 232 + ((i * 47) % 300), 42, 4);
    g.fillStyle(0xf0c98c).fillRect(Math.max(0, shore), 200, 960, 340);
    // The boat, still without its own picture.
    const y = boat.y + bob;
    g.fillStyle(0x160906).fillRect(HERE - 134, y - 26, 268, 44).fillStyle(0x975129).fillRect(HERE - 130, y - 22, 260, 36).fillStyle(0xbb6d35).fillRect(HERE - 130, y - 22, 260, 8);
    this.crew.forEach((one, i) => {
      this.place(one, HERE - 84 + i * 56 - this.pull * 8, y - 12, 100).setFrame(phase === 'cast' || phase === 'sinking' ? 0 : 6 + Math.round(this.pull * 2));
    });
    this.fish.forEach((one, i) => {
      const [dx, dy] = [((i * 37) % 120) - 60, ((i * 23) % 44) - 22];
      const x = phase === 'cast' ? shoal : phase === 'sinking' ? aim : HERE - 230;
      this.place(one, x + dx, (phase === 'cast' || phase === 'sinking' ? 440 : y + 20) + dy + Math.sin(this.clock * 4 + i) * 3, 200).setAlpha(phase === 'cast' ? 0.55 : 1);
    });
    this.rocks.forEach((one, i) => this.place(one, HERE + rocks[i].x - boat.x, rocks[i].y + 14, 90).setVisible(phase === 'row'));
    this.counter.setText(this.t('counter', { count: fish })).setVisible(phase === 'haul');
    this.drawRing(y);
  }

  /** The ring closes on the beat. When everybody can pull, it is golden and double. */
  private drawRing(y: number) {
    const { phase, aim, beat } = this.state;
    const g = this.ring.clear();
    if (phase === 'sinking') return;
    if (phase === 'cast') return void g.lineStyle(6, 0xffffff, this.glow).strokeEllipse(aim, 440, settings.shoalReach * 2, 60);
    const all = ready(this.state);
    const near = beat - Math.floor(beat);
    g.lineStyle(6, all ? 0xf6cf55 : 0xffffff).strokeCircle(HERE, y - 120, 24);
    if (all) g.strokeCircle(HERE, y - 120, 14);
    g.lineStyle(5, all ? 0xf6cf55 : 0x57b9f2).strokeCircle(HERE, y - 120, 24 + (1 - near) * 44);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'good' || event.type === 'together') this.pull = 1;
    if (event.type === 'weak') this.pull = 0.4;
    if (event.type === 'bump') this.scene.cameras.main.shake(120, 0.004);
  }
}

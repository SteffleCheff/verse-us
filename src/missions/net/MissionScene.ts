import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { FISH, ready, type NetState } from './logic.ts';
import settings from './settings.json';

/** The boat stays here on the screen; everything else moves past it. */
const HERE = 400;
const NET = HERE - 230;
/** The water's edge when the boat has arrived. */
const SHORE = HERE + 200;
const CREW = ['core/man', 'core/harvester', 'core/shepherd', 'core/servant', 'core/harvester2'];
const FALL = 0.7;

export class MissionScene extends MissionView<NetState> {
  readonly storyY = 116;
  private far!: Phaser.GameObjects.TileSprite;
  private sea!: Phaser.GameObjects.TileSprite;
  private beach!: Phaser.GameObjects.Image;
  private boat!: Phaser.GameObjects.Image;
  private crew: Sprite[] = [];
  private peter!: Sprite;
  private swimmer!: Sprite;
  private fire!: Sprite;
  private shoal: Sprite[] = [];
  private open!: Sprite;
  private full!: Sprite;
  private rocks: Sprite[] = [];
  private lines!: Phaser.GameObjects.Graphics;
  private ring!: Phaser.GameObjects.Graphics;
  private counter!: Phaser.GameObjects.Text;
  /** Goes from 1 to 0 after each pull. */
  private pull = 0;
  private shown = 0;
  /** 0 where the net fell, 1 behind the boat. */
  private drift = 0;

  build() {
    const { add } = this.scene;
    this.far = add.tileSprite(480, 110, 480, 110, this.key('sky')).setScale(2).setDepth(-1000);
    this.sea = add.tileSprite(480, 376, 480, 170, this.key('sea')).setScale(2).setDepth(-900);
    this.beach = add.image(0, 548, this.key('beach')).setScale(2).setOrigin(0, 1).setDepth(-880);
    this.fire = this.sprite('fire');
    this.boat = add.image(0, 0, this.key('boat')).setScale(2);
    this.crew = CREW.map((look) => this.sprite(look));
    this.peter = this.sprite('peter');
    this.swimmer = this.sprite('swimmer');
    this.shoal = Array.from({ length: 12 }, () => this.sprite('core/fish').setTint(0x2a5a9a).setAlpha(0.65));
    this.open = this.sprite('open');
    this.full = this.sprite('full');
    this.rocks = this.state.rocks.map(() => this.sprite('core/rock'));
    this.lines = add.graphics();
    this.ring = add.graphics().setDepth(880);
    this.counter = bigWord(this.scene, 480, 34, '').setDepth(885);
  }

  get hero() {
    return this.peter;
  }

  update(seconds: number) {
    const { phase, boat, aim, shoal, rocks, fish, left, beat } = this.state;
    this.pull = Math.max(0, this.pull - seconds * 4);
    const ashore = phase === 'haul';
    const shore = SHORE + settings.length - boat.x;
    const y = Math.round(boat.y + Math.sin(this.clock * 2) * 3);
    this.far.tilePositionX = boat.x * 0.03;
    this.sea.tilePositionX = boat.x / 2 + this.clock * 6;
    this.beach.x = shore - 96;
    this.place(this.fire, shore + 270, 300).setFrame(Math.floor(this.clock * 6) % 3);

    this.boat.setPosition(HERE, y).setDepth(boat.y);
    const rowing = phase === 'row';
    this.crew.forEach((one, i) => {
      if (ashore) this.place(one, SHORE + 118 + i * 46 + this.pull * 12, 400 + (i % 2) * 26);
      else this.place(one, HERE - 92 + i * 44 - this.pull * 8, y - 2, boat.y - 1);
      one.setFrame(ashore || rowing ? 6 + Math.round(this.pull) : Math.floor(this.clock * 1.5 + i) % 2).setFlipX(ashore);
    });

    // John 21:7: Peter swims ahead; later he helps with the net (21:11).
    const swim = HERE + 190 + beat * 46;
    this.swimmer.setVisible(rowing && swim < Math.min(1020, shore));
    this.place(this.swimmer, swim, 318 + Math.sin(this.clock * 4) * 3, 200).setFrame(Math.floor(this.clock * 4) % 2);
    this.peter.setVisible(!rowing);
    if (ashore) this.place(this.peter, SHORE + 70 + this.pull * 12, 412).setFrame(6 + Math.round(this.pull)).setFlipX(true);
    else this.place(this.peter, HERE + 112, y - 4, boat.y - 1).setFrame(phase === 'cast' ? 8 : 9).setFlipX(false);

    this.shoal.forEach((one, i) => {
      const [dx, dy] = [((i * 37) % 120) - 60, ((i * 23) % 44) - 22];
      this.place(one, shoal + dx, 424 + dy + Math.sin(this.clock * 4 + i) * 3, 150).setVisible(phase === 'cast').setFlipX(Math.cos(this.state.time * 0.8 + 1) < 0).setFrame(Math.floor(this.clock * 4 + i) % 2);
    });

    // The net flies, sinks, fills and is then dragged behind the boat.
    const gone = phase === 'sinking' ? 1 - Math.max(0, left) / 1.8 : 0;
    const air = Math.min(1, gone / FALL);
    this.open.setVisible(phase === 'sinking' && air < 1).setScale(0.6 + air * 1.6);
    this.place(this.open, HERE + 112 + (aim - HERE - 112) * air, y - 40 + (470 - y) * air - Math.sin(air * Math.PI) * 90, 700);
    this.shown += (fish / FISH - this.shown) * Math.min(1, seconds * 6);
    // It drifts from where it fell to its place behind the boat.
    this.drift = rowing ? Math.min(1, this.drift + seconds * 0.7) : ashore ? 1 : 0;
    const netX = ashore ? NET + (SHORE - 20 - NET) * this.shown : aim + (NET - aim) * this.drift;
    const netY = 458 + (y + 52 - 458) * Math.max(0, this.drift * 2 - 1);
    this.full.setVisible(phase !== 'cast' && (phase !== 'sinking' || air === 1));
    this.place(this.full, netX, netY + (ashore ? 40 * this.shown : 0), ashore ? 440 : boat.y + 1).setFrame(Math.floor(this.clock * 7) % 3);
    this.lines.clear().setDepth(ashore ? 439 : boat.y + 2);
    if (this.full.visible) {
      const [x, top] = ashore ? [SHORE + 84, 392] : this.drift < 1 ? [HERE + 116, y - 34] : [HERE - 136, y - 8];
      const from = [netX + (netX > x ? -70 : 70), this.full.y - 40];
      this.lines.lineStyle(6, 0x160906).lineBetween(from[0], from[1], x, top).lineStyle(2, 0xdcae7e).lineBetween(from[0], from[1], x, top);
    }

    this.rocks.forEach((one, i) => {
      const x = HERE + rocks[i].x - boat.x;
      this.place(one, x, rocks[i].y + 14, rocks[i].y).setVisible(rowing && x > -60 && x < shore - 60);
      if (one.visible) this.lines.fillStyle(0xffffff, 0.8).fillRect(x - 36, rocks[i].y + 10 + Math.round(Math.sin(this.clock * 3 + i)), 72, 4);
    });
    this.counter.setText(this.t('counter', { count: Math.round(this.shown * FISH) })).setVisible(ashore);
    this.drawRing(ashore ? SHORE + 160 : HERE, ashore ? 270 : y - 130);
  }

  /** The ring closes on the beat. When everybody can pull, it is golden and double. */
  private drawRing(x: number, y: number) {
    const { phase, aim, beat, story, done, help } = this.state;
    const g = this.ring.clear();
    if (phase === 'sinking' || story || done) return;
    if (phase === 'cast') return void g.lineStyle(10, 0x160906).strokeEllipse(aim, 420, settings.shoalReach * 2, 70).lineStyle(5, 0xffffff).strokeEllipse(aim, 420, settings.shoalReach * 2, 70);
    const all = ready(this.state);
    const near = beat - Math.floor(beat);
    const color = all ? 0xf6cf55 : 0xffffff;
    g.lineStyle(12, 0x160906).strokeCircle(x, y, 26).lineStyle(6, color).strokeCircle(x, y, 26);
    if (all) g.lineStyle(5, color).strokeCircle(x, y, 14);
    if (near < 0.15 || near > 0.88) g.fillStyle(color, help ? 1 : 0.8).fillCircle(x, y, 20);
    g.lineStyle(9, 0x160906).strokeCircle(x, y, 26 + (1 - near) * 44).lineStyle(4, 0x9defff).strokeCircle(x, y, 26 + (1 - near) * 44);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'good' || event.type === 'together') this.pull = 1;
    if (event.type === 'weak') this.pull = 0.4;
    if (event.type === 'bump') this.scene.cameras.main.shake(120, 0.004);
  }
}

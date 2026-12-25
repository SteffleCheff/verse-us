import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { LENGTH, WATER, type Obstacle, type PaulusState, type Wave } from './logic.ts';
import settings from './settings.json';

/** The plank stays here on the screen; everything else moves past it. */
const HERE = 300;
const KNEELING = 11;
const LOOKS = [['man', 'paul', 'servant'], ['harvester', 'soldier', 'man'], ['servant', 'harvester2', 'soldier'], ['soldier', 'man', 'harvester'], ['harvester2', 'servant', 'man']];

export class MissionScene extends MissionView<PaulusState> {
  readonly storyY = 116;
  private far!: Phaser.GameObjects.TileSprite;
  private sea!: Phaser.GameObjects.TileSprite;
  private wreck!: Phaser.GameObjects.Image;
  private beach!: Phaser.GameObjects.Image;
  private raft!: Phaser.GameObjects.Container;
  private riders: Sprite[] = [];
  private swimmers: Sprite[] = [];
  private landed: Sprite[] = [];
  private things = new Map<Obstacle, Sprite>();
  private waves = new Map<Wave, Sprite>();
  private crests: Sprite[] = [];
  private rain: Phaser.GameObjects.Rectangle[] = [];
  private wind: Phaser.GameObjects.Rectangle[] = [];
  private counter!: Phaser.GameObjects.Text;
  private shown = 0;
  /** Goes from 1 to 0 after each stroke of the paddle. */
  private stroke = 0;
  private fire!: Sprite;
  private foam!: Phaser.GameObjects.Rectangle;

  build() {
    this.far = this.scene.add.tileSprite(480, 110, 480, 110, this.key('sky')).setScale(2).setDepth(-1000);
    this.sea = this.scene.add.tileSprite(480, 376, 480, 170, this.key('sea')).setScale(2).setDepth(-900);
    this.crests = Array.from({ length: 18 }, () => this.sprite('crest').setDepth(-895));
    this.rain = Array.from({ length: 70 }, () => this.scene.add.rectangle(0, 0, 2, 16, 0xdceaf4, 0.55).setAngle(12).setDepth(860));
    this.wreck = this.scene.add.image(0, 262, this.key('wreck')).setScale(2).setOrigin(0.5, 1).setDepth(-890);
    this.beach = this.scene.add.image(0, 548, this.key('beach')).setScale(2).setOrigin(0, 1).setDepth(-880);
    this.fire = this.sprite('fire');
    this.landed = ['paul', 'princess', 'woman', 'man', 'servant', 'soldier', 'harvester', 'harvester2'].map((look) => this.sprite(`core/${look}`));
    this.foam = this.scene.add.rectangle(0, 0, 190, 6, 0xffffff, 0.75);
    this.riders = [-56, 0, 56].map((x) => this.scene.add.sprite(x, 0, 'core/man', KNEELING).setScale(2).setOrigin(0.5, 1));
    this.raft = this.scene.add.container(0, 0, [this.scene.add.image(0, 0, this.key('plank')).setScale(2), ...this.riders]);
    this.swimmers = [0, 1, 2].map((i) => this.sprite('swimmers', 0, 0, i));
    this.wind = Array.from({ length: 16 }, (_, i) => this.scene.add.rectangle(0, 60 + i * 28, 70 + (i % 4) * 30, 4, 0xffffff, 0.7).setDepth(850));
    this.counter = bigWord(this.scene, 480, 34, '').setDepth(880);
  }

  get hero() {
    return this.riders[0];
  }

  update(seconds: number) {
    const { plank, phase, trip, safe, left, story, done } = this.state;
    this.far.tilePositionX = plank.x * 0.04;
    this.sea.tilePositionX = plank.x / 2 + this.clock * 7;
    this.crests.forEach((crest, i) => {
      // Each crest lives for two seconds, then it comes up somewhere else.
      const age = this.clock / 2 + i * 0.31;
      const born = Math.floor(age);
      const x = (((i * 137 + born * 311 - plank.x - (age - born) * 60) % 1120) + 1120) % 1120;
      crest.setPosition(Math.round((x - 80) / 2) * 2, 236 + ((i * 71 + born * 43) % 290)).setFrame(Math.floor((age - born) * 5));
    });
    this.rain.forEach((drop, i) => {
      const fall = this.clock * (620 + (i % 5) * 60) + i * 173;
      drop.setPosition((((i * 89 - fall * 0.2 - plank.x * 0.3) % 980) + 980) % 980, (fall % 580) - 20);
    });
    this.wreck.x = 130 - plank.x * 0.32;
    this.beach.x = HERE + 60 + LENGTH - plank.x;
    // The counter climbs one by one.
    this.shown = Math.min(safe, this.shown + seconds * 34);
    this.counter.setText(this.t('counter', { count: Math.floor(this.shown) }));

    this.stroke = Math.max(0, this.stroke - seconds * 5);
    const riding = phase === 'riding';
    const bob = Math.sin(this.clock * 2.3) * 4;
    this.raft.setPosition(HERE, Math.round(plank.y + bob)).setDepth(plank.y).setAngle(Math.round(plank.tilt / 2) * 2);
    this.foam.setPosition(HERE - 6, plank.y + 12).setDepth(plank.y + 1).setScale(1 + Math.sin(this.clock * 5) * 0.05, 1);
    this.riders.forEach((rider, i) => {
      rider.setTexture(`core/${LOOKS[trip][i]}`).setVisible(riding).setAngle(-plank.tilt * 0.35);
      rider.setFrame(plank.holding || Math.abs(plank.tilt) > 18 ? 7 : KNEELING).setPosition(-56 + i * 56 + this.stroke * 6, 4);
    });
    this.swimmers.forEach((swimmer, i) => {
      swimmer.setVisible(phase === 'climbing');
      this.place(swimmer, HERE - 74 + i * 72, plank.y + 24 + Math.sin(this.clock * 4 + i) * 4, plank.y + 2).setFrame(trip === 0 && i === 1 ? 3 : i);
    });

    this.showAll(this.things, this.state.obstacles, (sprite, thing) => {
      this.place(sprite, HERE + thing.x - plank.x, thing.y + 16 + Math.sin(this.clock * 2 + thing.x) * 3, thing.y).setFrame(thing.kind).setAlpha(thing.hit ? 0.6 : 1);
    }, 'driftwood');
    this.showAll(this.waves, this.state.waves, (sprite, wave) => {
      this.place(sprite, HERE + 60 + wave.x - plank.x, WATER.bottom + 36, -500).setFrame(Math.floor(this.clock * 5) % 3);
    }, 'wave');
    this.blow(seconds);

    const shore = this.beach.x;
    const walking = phase === 'ashore' && !story && !done;
    this.landed.forEach((one, i) => {
      // Islanders wait by the fire. Paul joins them after the first trip, the others with their group.
      const here = i === 1 || i === 2 || (i === 0 ? trip > 0 || phase === 'ashore' : i - 3 < trip + (phase === 'ashore' ? 1 : 0));
      const goal = 330 + ((i * 97) % 250);
      const fresh = walking && (i === 0 ? trip === 0 : i === trip + 3);
      this.place(one, shore + (fresh ? goal - Math.max(0, left / 2.6) * 220 : goal), 330 + ((i * 53) % 150)).setVisible(here);
      this.animate(one, fresh, fresh ? 1 : i % 2 ? 1 : -1);
      if (!fresh && walking) one.setFrame(9);
    });
    this.place(this.fire, shore + 470, 400).setFrame(Math.floor(this.clock * 7) % 3);
  }

  /** One sprite for each thing of the rules; old ones go when a new trip starts. */
  private showAll<T>(sprites: Map<T, Sprite>, things: T[], show: (sprite: Sprite, thing: T) => void, name: string) {
    for (const [thing, sprite] of sprites) if (!things.includes(thing)) sprites.delete(thing) && sprite.destroy();
    for (const thing of things) {
      if (!sprites.has(thing)) sprites.set(thing, this.sprite(name));
      show(sprites.get(thing)!, thing);
    }
  }

  private blow(seconds: number) {
    const { gust } = this.state;
    this.wind.forEach((line, i) => {
      line.setVisible(Boolean(gust));
      if (!gust) return;
      const pushing = gust.warn <= 0;
      line.x += gust.side * (pushing ? 1500 : 700) * seconds;
      if (line.x < -120 || line.x > 1080) line.x = gust.side > 0 ? -100 - i * 20 : 1060 + i * 20;
      line.setAlpha(pushing ? 0.75 : 0.35);
    });
  }

  onEvent(event: GameEvent) {
    if (event.type === 'stroke') this.stroke = 1;
    if (event.type === 'fall') this.scene.cameras.main.shake(160, 0.006);
    if (event.type === 'ashore' && this.state.trip < settings.groups.length - 1) this.scene.time.delayedCall(2300, () => this.scene.cameras.main.flash(500, 230, 236, 240));
  }
}

import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord, panel } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { LAPS, dayOf, type JerichoState, type Sign } from './logic.ts';
import settings from './settings.json';

const FLOOR = 374;
const LANE = 430;
const RING = 190;
const PACE = 250;

export class MissionScene extends MissionView<JerichoState> {
  private far!: Phaser.GameObjects.Image;
  private wall!: Phaser.GameObjects.TileSprite;
  private earth!: Phaser.GameObjects.TileSprite;
  private edge!: Phaser.GameObjects.TileSprite;
  private dust: Phaser.GameObjects.Rectangle[] = [];
  private rubble!: Phaser.GameObjects.Image;
  private column: { sprite: Sprite; x: number }[] = [];
  private ark!: Phaser.GameObjects.Image;
  private joshua!: Sprite;
  private marcher!: Sprite;
  private friend!: Sprite;
  private arrow!: Phaser.GameObjects.Triangle;
  private ring!: Phaser.GameObjects.Arc;
  private lane!: ReturnType<typeof panel>;
  private signs = new Map<Sign, Sprite>();
  private night!: Phaser.GameObjects.Rectangle;
  private counter!: Phaser.GameObjects.Text;
  private bar!: Phaser.GameObjects.Rectangle;
  private bubble!: Phaser.GameObjects.Text;
  private walked = 0;
  private step = 0;
  private stumble = 0;
  private fallen = 0;

  build() {
    const { add } = this.scene;
    this.far = this.backdrop('sky');
    this.wall = add.tileSprite(480, 216, 480, 124, this.key('wall')).setScale(2).setDepth(-900);
    this.rubble = add.image(480, 350, this.key('rubble')).setScale(2).setOrigin(0.5, 1).setDepth(-890).setVisible(false);
    this.earth = add.tileSprite(480, 448, 480, 120, this.key('ground')).setScale(2).setDepth(-880);
    this.edge = add.tileSprite(480, 506, 480, 40, this.key('edge')).setScale(2).setDepth(660);
    this.dust = Array.from({ length: 26 }, () => add.rectangle(0, 0, 8, 6, 0xf0d6a8, 0.8).setDepth(FLOOR + 8));
    // From the front: Joshua, armed men, seven priests, the ark, the rear guard, the people.
    const row = (name: string, places: number[]) => places.map((x) => ({ sprite: this.sprite(name), x }));
    this.joshua = this.sprite('core/joshua');
    this.column = [
      ...row('armed', [858, 812]),
      ...row('horn-blower', [756, 714, 672, 630, 588, 546, 504]),
      ...row('bearer', [448, 344]),
      ...row('armed', [288, 242]),
    ];
    this.ark = add.image(396, 0, this.key('ark')).setScale(2).setOrigin(0.5, 1);
    this.friend = this.sprite('core/harvester2');
    this.marcher = this.sprite('core/soldier');
    this.arrow = add.triangle(0, 0, 0, 0, 20, 0, 10, 14, 0xfcda4f).setStrokeStyle(3, 0x160906).setDepth(890);
    this.bubble = bigWord(this.scene, 0, 0, this.t('hush')).setDepth(892).setAlpha(0);

    this.lane = panel(this.scene, 480, LANE, 860, 62).setDepth(700);
    this.ring = add.circle(RING, LANE, 33).setStrokeStyle(5, 0xfcda4f).setDepth(720);
    this.bar = add.rectangle(280, LANE, 0, 30, 0xf6cf55).setOrigin(0, 0.5).setDepth(720);
    this.night = add.rectangle(480, 270, 960, 540, 0x0a1030, 0).setDepth(680);
    this.counter = bigWord(this.scene, 480, 34, '').setDepth(880);
  }

  get hero() {
    return this.marcher;
  }

  update(seconds: number) {
    const { phase, clock, beat, lap, story, shout } = this.state;
    const marching = phase === 'marching' && !story;
    const lapNow = Math.min(lap, LAPS - 1);
    this.counter.setText(lapNow < 6 ? this.t('day', { day: dayOf(lapNow) }) : this.t('round', { round: lapNow - 5 }));

    // Everyone moves in step with the drum, not with the clock.
    if (marching) {
      this.walked += (seconds / beat) * 26;
      this.step = Math.floor((clock / beat) * 2);
    }
    this.wall.tilePositionX = Math.round(this.walked);
    this.earth.tilePositionX = Math.round(this.walked * 1.4);
    this.edge.tilePositionX = Math.round(this.walked * 2);
    // Dust rises behind the feet.
    this.dust.forEach((bit, i) => {
      const age = (this.clock * 1.6 + i * 0.37) % 1;
      bit.setVisible(marching).setPosition(70 + ((i * 131) % 830) - age * 40, FLOOR + 6 - age * 12).setAlpha(0.7 * (1 - age));
    });
    this.far.setX(480);
    const hop = marching ? Math.abs(Math.sin((clock / beat) * Math.PI)) * 5 : 0;

    this.place(this.joshua, 908, FLOOR - 6 - hop);
    if (phase === 'shouting' || phase === 'falling') this.joshua.setFrame(9);
    else this.animate(this.joshua, false, 1).setFrame(marching ? 2 + (this.step % 4) : 0);
    this.column.forEach(({ sprite, x }, i) => this.place(sprite, x, FLOOR - (i % 2) * 6 - hop).setFrame(marching ? (this.step + i) % 4 : 1));
    this.ark.setPosition(396, Math.round(FLOOR - 16 - hop)).setDepth(FLOOR - 8);

    this.stumble = Math.max(0, this.stumble - seconds * 2.5);
    this.place(this.friend, 70, FLOOR - 4 - hop, FLOOR - 2).setFrame(this.bubble.alpha > 0 ? 10 : phase === 'shouting' && shout > 0 ? 9 : marching ? 2 + (this.step % 4) : 0);
    this.place(this.marcher, 130, FLOOR + 6 - hop, FLOOR + 6).setAngle(Math.sin(this.stumble * 12) * this.stumble * 12);
    this.marcher.setFrame(phase === 'shouting' && shout > 0 ? 9 : marching ? 2 + (this.step % 4) : 0);
    this.arrow.setPosition(130, FLOOR - 82 - Math.sin(this.clock * 4) * 4);
    this.bubble.setPosition(96, FLOOR - 92);

    this.showSigns(marching);
    this.bar.setVisible(phase === 'shouting').setSize(560 * shout, 30);
    this.lane.setVisible(!story && (phase === 'marching' || phase === 'shouting'));
    this.night.setAlpha(1).setFillStyle(0x0a1030, phase === 'night' ? Math.sin(Math.min(1, clock / settings.nightSeconds) * Math.PI) * 0.72 : 0);
    if (phase === 'falling') this.fall(seconds);
  }

  private showSigns(visible: boolean) {
    const { signs, clock, beat } = this.state;
    const near = Math.abs(((clock / beat + 0.5) % 1) - 0.5);
    this.ring.setVisible(visible).setScale(1.12 - near * 0.3);
    for (const [sign, sprite] of this.signs) if (!signs.includes(sign)) this.signs.delete(sign) && sprite.destroy();
    for (const sign of signs) {
      if (!this.signs.has(sign)) this.signs.set(sign, this.sprite('signs', 0, LANE, sign.kind === 'step' ? 0 : sign.kind === 'turn' ? 1 + sign.turn : 5).setOrigin(0.5).setDepth(710));
      const sprite = this.signs.get(sign)!;
      const x = RING + (sign.at - clock) * PACE;
      sprite.setX(Math.round(x)).setVisible(visible && x > 76 && x < 884 && (sign.result !== 'good' || sign.kind === 'quiet')).setAlpha(sign.result === 'missed' ? 0.35 : 1);
    }
  }

  /** The wall sinks down in the distance. Nobody stands on it or near it. */
  private fall(seconds: number) {
    this.fallen = Math.min(1, this.fallen + seconds / (settings.fallSeconds - 1));
    const steps = Math.round(this.fallen * 14) / 14;
    this.wall.setPosition(480 + (Math.floor(this.clock * 24) % 2 ? 3 : -3) * (this.fallen < 1 ? 1 : 0), 216 + steps * 250);
    this.rubble.setVisible(this.fallen > 0.35).setY(350 + Math.round((1 - this.fallen) * 40));
    if (this.fallen >= 1 || Math.random() > 0.5) return;
    const dust = this.scene.add.rectangle(Math.random() * 960, 300 + Math.random() * 40, 30 + Math.random() * 40, 20 + Math.random() * 24, 0xe2c49a, 0.85).setDepth(-870);
    this.scene.tweens.add({ targets: dust, y: dust.y - 90 - Math.random() * 90, alpha: 0, duration: 1300, onComplete: () => dust.destroy() });
  }

  onEvent(event: GameEvent) {
    if (event.type === 'stumble') this.stumble = 1;
    if (event.type === 'early') {
      this.scene.tweens.killTweensOf(this.bubble);
      this.bubble.setAlpha(1);
      this.scene.tweens.add({ targets: this.bubble, alpha: 0, delay: 700, duration: 200 });
    }
    if (event.type === 'good' || event.type === 'perfect') {
      const ring = this.scene.add.circle(RING, LANE, 30).setStrokeStyle(6, event.type === 'perfect' ? 0xfff0a0 : 0xffffff).setDepth(730);
      this.scene.tweens.add({ targets: ring, scale: 1.7, alpha: 0, duration: 260, onComplete: () => ring.destroy() });
    }
    if (event.type === 'fall') this.scene.cameras.main.shake(2600, 0.005);
  }
}

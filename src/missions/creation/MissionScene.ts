import type Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import type { GameEvent } from '../../core/game.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { LEDGE, STAND, type CreationState, type Piece } from './logic.ts';
import settings from './settings.json';

type Picture = Phaser.GameObjects.Image;

export class MissionScene extends MissionView<CreationState> {
  private child!: Sprite;
  private light!: Phaser.GameObjects.Arc;
  private bright!: Picture;
  private sky!: Picture;
  private clouds: Picture[] = [];
  private land!: Picture;
  private lights!: Picture;
  private haze!: Phaser.GameObjects.Rectangle;
  private couple!: Picture;
  private birds: Sprite[] = [];
  private fishes: Sprite[] = [];
  private whale!: Sprite;
  private front!: Phaser.GameObjects.Container;
  private animals: Sprite[] = [];
  private pieces = new Map<Piece, Sprite>();
  private ring!: Phaser.GameObjects.Arc;

  build() {
    this.backdrop('day-0');
    this.bright = this.backdrop('day-1').setDepth(-990);
    this.sky = this.layer('day-2', -980);
    this.lights = this.layer('day-4', -970);
    this.clouds = [0, 1, 2].map((i) => this.layer('cloud', -960).setScale(2 - i * 0.4));
    this.whale = this.sprite('whale').setDepth(-950);
    this.fishes = [0, 1, 2].map(() => this.sprite('core/fish').setDepth(-950));
    this.land = this.layer('day-3', -940);
    this.haze = this.scene.add.rectangle(480, 270, 960, 540, 0xf3efe0, 0).setDepth(-930);
    this.couple = this.layer('couple', -920).setPosition(428, 296);
    this.birds = [0, 1, 2, 3].map(() => this.sprite('core/bird').setDepth(-910));
    this.front = this.scene.add.container(0, 0, [this.scene.add.image(0, 452, this.key('ledge')).setScale(2).setOrigin(0), this.scene.add.image(STAND, 474, this.key('stand')).setScale(2).setOrigin(0.5, 1)]).setDepth(-100);
    this.ring = this.scene.add.circle(STAND, 372, 42).setStrokeStyle(4, 0xfff0a0).setDepth(-50);
    this.light = this.scene.add.circle(0, 0, 80, 0xfcda4f, 0.16).setDepth(LEDGE - 1);
    this.child = this.sprite('child');
  }

  private layer(name: string, depth: number) {
    return this.scene.add.image(0, 0, this.key(name)).setOrigin(0).setScale(2).setDepth(depth);
  }

  update(seconds: number) {
    const { state } = this;
    const { child, days, greeting, story } = state;
    const grown = (day: number) => (days >= day ? 1 : days === day - 1 ? (state.growing ?? 0) : 0);
    // In steps, not smooth: it fits the pixels better.
    const step = (value: number) => Math.round(value * 16) / 16;
    audio.layers = days + 1;

    this.bright.setAlpha(step(grown(1)));
    this.sky.setAlpha(step(grown(2)));
    this.clouds.forEach((cloud, i) => {
      const drift = (this.clock * (5 + i * 3) + i * 390) % 1240;
      cloud.setPosition(Math.round(drift - 260), Math.round(24 + i * 38 + (1 - grown(2)) * 190)).setAlpha(step(grown(2)));
    });
    this.land.setPosition(0, Math.round((1 - grown(3)) * 150) * 2).setVisible(grown(3) > 0);
    this.lights.setAlpha(step(grown(4)));
    this.haze.setFillStyle(0xf3efe0, 0.26 * step(grown(1) - grown(4)));
    this.livelySea(grown(5));
    this.couple.setVisible(grown(6) > 0).setAlpha(step(grown(6)));

    if (greeting > 0 || state.done) this.front.y = Math.min(260, this.front.y + seconds * 200);
    this.place(this.child, child.x, child.y - child.lift, child.y);
    this.animate(this.child, child.moving && !story, child.facing, 11);
    this.light.setPosition(child.x + child.facing * 14, child.y - child.lift - 30).setVisible(days === 0).setScale(1 + this.glow * 0.08);
    this.showPieces();
    this.showAnimals(grown(6));
  }

  private livelySea(shown: number) {
    this.birds.forEach((bird, i) => {
      const x = ((this.clock * (60 + i * 14) + i * 270) % 1100) - 70;
      this.place(bird, x, 70 + i * 26 + Math.sin(this.clock * 1.6 + i) * 14, -910).setFrame(Math.floor(this.clock * 7 + i) % 3).setAlpha(Math.round(shown * 8) / 8);
    });
    this.fishes.forEach((fish, i) => {
      // Up and down again in an arc, then a pause under water.
      const turn = (this.clock * 0.42 + i * 0.36) % 1;
      const jump = turn / 0.4;
      fish.setVisible(shown > 0.4 && jump < 1);
      this.place(fish, 610 + i * 105 + jump * 60, 300 - Math.sin(jump * Math.PI) * 62, -950).setFlipX(false).setAngle(jump * 80 - 40);
    });
    const swim = 700 + Math.sin(this.clock * 0.22) * 110;
    this.place(this.whale, swim, 274 + Math.sin(this.clock * 1.3) * 4, -951).setVisible(shown > 0.6);
    this.whale.setFrame(Math.floor(this.clock * 0.7) % 3 === 0 ? 1 : 0).setFlipX(Math.cos(this.clock * 0.22) > 0);
  }

  private showPieces() {
    const { pieces, held, days, help } = this.state;
    for (const [piece, sprite] of this.pieces) if (!pieces.includes(piece)) this.pieces.delete(piece) && sprite.destroy();
    for (const piece of pieces) {
      if (!this.pieces.has(piece)) this.pieces.set(piece, this.sprite('pieces', 0, 0, piece.day).setOrigin(0.5));
      const right = help && piece.day === days && piece !== held;
      this.place(this.pieces.get(piece)!, piece.x, piece.y + (piece === held ? 0 : Math.sin(this.clock * 2 + piece.home.x) * 6), 600).setScale(right ? 2 + this.glow * 0.5 : 2);
    }
    this.ring.setVisible(held !== null).setScale(0.85 + this.glow * 0.2);
  }

  private showAnimals(shown: number) {
    const { animals, growing, days, story } = this.state;
    if (shown > 0 && this.animals.length === 0) {
      // Before the walk they already come in from both sides behind the ledge.
      this.animals = ['elephant', 'sheep', 'gazelle', 'lion', 'rabbit', 'horse', 'rabbit'].map((kind) => this.sprite(`core/${kind}`));
    }
    this.animals.forEach((sprite, i) => {
      const animal = animals[i];
      const walking = animal ? animal.moving && !story : days < 6 && growing !== null;
      const x = animal?.x ?? 110 + i * 125 + (1 - shown) * (i < 3 ? -480 : 560);
      const y = animal?.y ?? 395 + ((i * 53) % 100);
      this.place(sprite, x, y, animal ? y : -200 + i);
      sprite.setFlipX((animal?.facing ?? (i < 3 ? 1 : -1)) < 0);
      sprite.setFrame(walking ? 2 + (Math.floor(this.clock * 7 + i) % 4) : Math.floor(this.clock * 1.3 + i * 0.6) % 2);
    });
  }

  onEvent(event: GameEvent) {
    if (event.type === 'grow') this.scene.cameras.main.flash(260, 255, 246, 208);
    if (event.type === 'call') {
      const ring = this.scene.add.circle(event.x!, event.y!, settings.callReach).setStrokeStyle(5, 0xffffff).setScale(0.15).setDepth(700);
      this.scene.tweens.add({ targets: ring, scale: 1, alpha: 0, duration: 600, onComplete: () => ring.destroy() });
    }
    if (event.type === 'greet') {
      const i = this.state.animals.findIndex((animal) => animal.x === event.x);
      if (i >= 0) this.scene.tweens.add({ targets: this.animals[i], scaleY: 2.25, duration: 130, yoyo: true, repeat: 1 });
    }
  }
}

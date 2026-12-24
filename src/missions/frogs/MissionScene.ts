import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { PLACES, type Frog, type FrogsState } from './logic.ts';
import settings from './settings.json';

/** Colours of the sky from one afternoon to the next morning. */
const SKY = [0x57b9f2, 0xe8a070, 0x4a3a78, 0x141f55, 0x141f55, 0x4a5ca8, 0xf0b890, 0x8cc8f4];

/** Where frogs sit in the grass behind the two doors. */
const DOORS = [[208, 220], [246, 212], [226, 196], [702, 212], [740, 220], [722, 194]];

export class MissionScene extends MissionView<FrogsState> {
  readonly storyY = 116;
  private servant!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private sky!: Phaser.GameObjects.Rectangle;
  private light!: Phaser.GameObjects.Arc;
  private dark!: Phaser.GameObjects.Rectangle;
  private frogs = new Map<Frog, Sprite>();
  private places: Phaser.GameObjects.Image[] = [];
  private cloth!: Phaser.GameObjects.Image;
  private broom!: Phaser.GameObjects.Arc;
  private pause!: Phaser.GameObjects.Rectangle;

  private outside: Sprite[] = [];

  build() {
    const { add } = this.scene;
    this.sky = add.rectangle(480, 130, 960, 260, SKY[0]).setDepth(-1010);
    this.light = add.circle(0, 0, 13, 0xfff8d8).setDepth(-1005);
    this.outside = DOORS.map(([x, y], i) => this.sprite('core/frog', x, y).setDepth(-850).setTint(0xb8d0b0).setFlipX(i % 2 === 1));
    this.backdrop('room');
    this.dark = add.rectangle(480, 270, 960, 540, 0x141f55, 0).setDepth(800);
    this.places = PLACES.map((place) => add.image(place.x, place.y, this.key(place.name)).setScale(2).setOrigin(0.5, 1).setDepth(place.y - 8));
    this.cloth = add.image(0, 0, this.key('cloth')).setScale(2).setOrigin(0.5, 1).setVisible(false);
    this.under = this.shadow(36);
    this.servant = this.sprite('servant');
    this.broom = add.arc(0, 0, 62, 200, 340).setStrokeStyle(7, 0xffffff, 0.8).setClosePath(false).setVisible(false).setDepth(790);
    this.pause = add.rectangle(0, 0, 0, 7, 0xf6cf55).setStrokeStyle(2, 0x160906).setOrigin(0, 0.5).setDepth(795);
  }

  get hero() {
    return this.servant;
  }

  update() {
    // Outside the doors it is full of frogs, too. They do not come in.
    this.outside.forEach((frog, i) => {
      const jump = Math.max(0, Math.sin(this.clock * 3 + i * 1.9));
      frog.setY(DOORS[i][1] - Math.round(jump * 7) * 2).setFrame(jump > 0.2 ? 2 : 0).setVisible(!this.state.done);
    });
    const { servant, cover, story, time, done } = this.state;
    this.place(this.servant, servant.x, servant.y);
    this.under.setPosition(servant.x, servant.y - 2);
    this.animate(this.servant, servant.moving && !story, servant.facing, 12);
    const swing = servant.sweeping / settings.sweepSeconds;
    if (swing > 0) this.servant.setFrame(6 + (Math.floor((1 - swing) * 3) % 3));
    this.broom.setVisible(swing > 0).setPosition(servant.x, servant.y - 14).setAngle(servant.facing * (1 - swing) * 60 + 180);

    this.cloth.setVisible(cover !== null);
    this.pause.setVisible(cover !== null);
    if (cover) {
      const place = PLACES[cover.place];
      this.cloth.setPosition(place.x, place.y - 22).setDepth(place.y - 4).setAlpha(cover.left < 1.2 ? this.glow : 1);
      this.pause.setPosition(place.x - 60, place.y + 12).setSize((120 * cover.left) / settings.coverSeconds, 7);
    }
    this.places.forEach((image, i) => {
      // A place full of frogs trembles a little.
      const guests = this.state.frogs.filter((frog) => frog.mode === 'sitting' && frog.goal === i).length;
      image.setX(PLACES[i].x + (guests >= settings.seats ? Math.round(Math.sin(this.clock * 30)) * 2 : 0));
    });

    const day = Math.min(0.999, time / settings.seconds);
    this.sky.setFillStyle(SKY[Math.floor(day * SKY.length)]);
    const night = day > 0.3 && day < 0.74;
    const way = night ? (day - 0.3) / 0.44 : day < 0.3 ? 0.55 + day * 1.8 : (day - 0.74) * 1.6;
    this.light.setPosition(420 + way * 130, 118 - Math.sin(Math.min(1, way) * Math.PI) * 28).setFillStyle(night ? 0xe8ecff : 0xfff0a0);
    this.dark.setAlpha(1).setFillStyle(0x141f55, Math.max(0, Math.sin(((day - 0.18) / 0.66) * Math.PI)) * 0.34 * (day > 0.18 && day < 0.84 ? 1 : 0));
    this.showFrogs(done);
  }

  private showFrogs(done: boolean) {
    const { frogs } = this.state;
    for (const [frog, sprite] of this.frogs) if (!frogs.includes(frog)) this.frogs.delete(frog) && sprite.destroy();
    for (const frog of frogs) {
      if (!this.frogs.has(frog)) this.frogs.set(frog, this.sprite(frog.big ? 'core/frog-big' : 'core/frog'));
      const sprite = this.frogs.get(frog)!;
      const lift = frog.hop === null ? 0 : Math.sin(Math.min(1, frog.hop) * Math.PI) * (frog.mode === 'sitting' ? 46 : 26);
      this.place(sprite, frog.x, frog.y - lift, frog.mode === 'sitting' ? PLACES[frog.goal].y - 6 : frog.y);
      sprite.setFrame(frog.hop === null ? Math.floor(this.clock * 2 + Math.abs(frog.to.x)) % 2 : 2).setFlipX(frog.facing < 0);
      // The plague is over: the frogs are not shown any more.
      sprite.setAlpha(done ? Math.max(0, sprite.alpha - 0.03) : 1);
    }
  }

  onEvent(event: GameEvent) {
    if (event.type === 'morning') this.scene.cameras.main.flash(700, 255, 240, 200);
  }
}

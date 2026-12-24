import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { cardPicture } from '../../core/card.ts';
import { goOn, isOn, shownMissions, type GameResult } from '../../core/extras.ts';
import { clamp } from '../../core/game.ts';
import { t, translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import type { MissionInfo } from '../../core/missions.ts';
import { UI } from '../../core/palette.ts';
import { pin } from '../../core/pin.ts';
import { save, saved } from '../../core/storage.ts';
import { arrive, buttonBar, go, label, leaving, panel } from '../../core/ui.ts';
import { PERSON } from '../../core/view.ts';
import { Hiding } from './hiding.ts';
import spots from './spots.json';

type Moving = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform;
interface Spot {
  x: number;
  y: number;
  sound: string;
  things: [string, number, number][];
}
interface Place extends Spot {
  mission: MissionInfo;
  parts: Moving[];
  filled: boolean;
}

const WORLD = 1920;
const REACH = 130;
const SPEED = 240;

export class Album extends Phaser.Scene {
  private places: Place[] = [];
  private child!: Phaser.GameObjects.Sprite;
  private name!: Phaser.GameObjects.Text;
  private nameBox!: Phaser.GameObjects.Graphics;
  private hiding?: Hiding;
  private result?: GameResult;
  /** Seconds in which the new picture drops in and the child waits. */
  private wait = 0;

  constructor() {
    super('Album');
  }

  create(data: Partial<GameResult>) {
    arrive(this);
    this.result = data.mission ? (data as GameResult) : undefined;
    this.add.image(0, 0, 'album/land').setOrigin(0).setScale(2).setDepth(-1000);
    const known = spots as unknown as Record<string, Spot>;
    let extra = 0;
    this.places = shownMissions().map((mission) => {
      // Games without a drawn place get a sign with their card.
      const spot = known[mission.id] ?? { ...this.free(extra++), sound: 'collect', things: [] };
      return { ...spot, mission, parts: [], filled: saved.album.includes(mission.id) };
    });
    this.places.forEach((place) => this.build(place));

    const fresh = this.places.find(({ mission }) => mission.id === this.result?.mission);
    const start = fresh ?? { x: 330, y: 380 };
    this.child = this.add.sprite(clamp(start.x - 100, 40, WORLD - 40), start.y + 20, 'core/child').setScale(2).setOrigin(0.5, 1);
    this.cameras.main.setBounds(0, 0, WORLD, 540).startFollow(this.child, true, 0.12, 0.12);
    this.hiding = isOn('hidden-animals') ? new Hiding(this, () => this.celebrate('found')) : undefined;
    this.nameBox = this.add.graphics().setDepth(2000);
    this.name = label(this, 0, 0, ' ', 'text').setDepth(2001);
    pin(buttonBar(this, 112, 510, 'b', t(this.result ? 'pause.resume' : 'back'), 190).setDepth(3000));
    pin(buttonBar(this, 848, 510, 'a', translate('album', 'move'), 190).setDepth(3000));
    this.showCount();
    this.wait = 0;
    if (fresh && !fresh.filled) this.dropIn(fresh);
    audio.loop('menu');
  }

  private free(i: number) {
    return { x: 80 + ((i * 250 + 1720) % 1840), y: 300 + (i % 2) * 30 };
  }

  private build(place: Place) {
    const { x, y, things, mission } = place;
    place.parts = things.length
      ? things.map(([key, dx, dy]) => this.add.sprite(x + dx, y + dy, key, 0).setScale(2).setOrigin(0.5, 1).setDepth(y + dy))
      : [
          this.add.rectangle(x, y - 14, 8, 36, 0x68341b).setDepth(y),
          this.add.rectangle(x, y - 62, 136, 70, 0x33150a).setDepth(y),
          (cardPicture(this, x, y - 62, mission.id, 126) as Phaser.GameObjects.Sprite).setDepth(y),
        ];
    this.color(place);
  }

  /** An empty place shows only the dark shapes and its number. */
  private color(place: Place) {
    place.parts.forEach((part) => {
      const { filled } = place;
      (part as unknown as Phaser.GameObjects.Components.Alpha).setAlpha(filled ? 1 : 0.4);
      if (part instanceof Phaser.GameObjects.Sprite) part.setTint(filled ? 0xffffff : 0x0b1b4d);
    });
  }

  private showCount() {
    const done = this.places.filter(({ filled }) => filled).length;
    const dots = this.places.map(({ filled }, i) => {
      const x = 480 + (i - (this.places.length - 1) / 2) * 34;
      return this.add.image(x, 30, 'core/star', filled ? 0 : 1).setScale(filled ? 1.6 : 1.2);
    });
    pin(this.add.container(0, 0, [panel(this, 480, 30, this.places.length * 34 + 30, 42, { cut: 8, alpha: 0.9 }), ...dots]).setDepth(2900));
    return done;
  }

  private dropIn(place: Place) {
    this.wait = 1.6;
    save({ album: [...saved.album, place.mission.id] });
    this.time.delayedCall(500, () => {
      place.filled = true;
      this.color(place);
      place.parts.forEach((part, i) => {
        this.tweens.add({ targets: part, y: { from: part.y - 420, to: part.y }, duration: 700, delay: i * 90, ease: 'Bounce.out' });
      });
    });
    this.time.delayedCall(1100, () => {
      audio.play(place.sound);
      audio.play('success');
      this.sparkle(place.x, place.y - 30);
      if (this.showCount() === this.places.length) this.celebrate('full');
    });
  }

  private sparkle(x: number, y: number, count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const bit = this.add.rectangle(x, y, 6, 6, [0xffffff, 0xfbbd28, 0x57b9f2][i % 3]).setDepth(1900);
      this.tweens.add({ targets: bit, x: x + Math.cos(angle) * 90, y: y + Math.sin(angle) * 60, alpha: 0, duration: 800, ease: 'Quad.out', onComplete: () => bit.destroy() });
    }
  }

  /** The album is full, or all animals are found: everyone jumps and coloured paper rains. */
  private celebrate(words: 'full' | 'found') {
    this.wait = 3;
    const line = label(this, 480, 200, translate('album', words), 'name', { size: 64, width: 860, color: UI.gold }).setStroke('#0B1B4D', 12).setDepth(2950);
    pin(line);
    this.tweens.add({ targets: line, scale: { from: 0.4, to: 1 }, duration: 500, ease: 'Back.out' });
    this.time.delayedCall(5000, () => line.destroy());
    this.time.addEvent({ delay: 420, repeat: 8, callback: () => this.places.forEach((place) => Math.random() < 0.5 && this.jump(place)) });
    for (let i = 0; i < 90; i++) {
      const paper = pin(this.add.rectangle((i * 137) % 960, -20 - ((i * 53) % 500), 8, 12, [0xfbbd28, 0xe0412f, 0x57b9f2, 0x8db944, 0xffffff][i % 5]).setDepth(2940));
      this.tweens.add({ targets: paper, y: 580, angle: 360 + i * 20, duration: 2600 + (i % 7) * 300, onComplete: () => paper.destroy() });
    }
    audio.play('horn');
  }

  private jump({ parts }: Place) {
    parts.forEach((part, i) => {
      if (this.tweens.isTweening(part)) return;
      this.tweens.add({ targets: part, y: part.y - 34, duration: 190, delay: i * 70, yoyo: true, ease: 'Quad.out' });
    });
  }

  update(time: number, delta: number) {
    const seconds = Math.min(delta, 100) / 1000;
    this.wait = Math.max(0, this.wait - seconds);
    const { x, y, aHit, bHit } = input.now;
    const moving = this.wait === 0 && !leaving(this) && (x !== 0 || y !== 0);
    if (moving) {
      const length = Math.hypot(x, y);
      this.child.x = clamp(this.child.x + (x / length) * SPEED * seconds, 40, WORLD - 170);
      this.child.y = clamp(this.child.y + (y / length) * SPEED * seconds, 290, 500);
      if (x) this.child.setFlipX(x < 0);
    }
    const frames = moving ? PERSON.walk : PERSON.stand;
    this.child.setFrame(frames[Math.floor(time / (moving ? 110 : 600)) % frames.length]).setDepth(this.child.y);
    this.places.forEach(({ parts, filled }, i) => {
      if (filled) parts.forEach((part) => part instanceof Phaser.GameObjects.Sprite && part.texture.frameTotal > 6 && part.setFrame(Math.floor(time / 600 + i * 0.4) % 2));
    });

    this.hiding?.update(time);
    const near = this.places
      .map((place) => ({ place, far: Math.hypot(place.x - this.child.x, (place.y - this.child.y) * 1.4) }))
      .filter(({ far }) => far < REACH)
      .sort((a, b) => a.far - b.far)[0]?.place;
    this.showName(this.wait > 0 || this.hiding?.near(this.child.x, this.child.y) ? undefined : near);
    if (leaving(this)) return;
    if (aHit && this.wait === 0) {
      if (this.hiding?.look(this.child.x, this.child.y)) {
        // The child looked into a bush.
      } else if (near?.filled) {
        this.jump(near);
        audio.play(near.sound);
        this.sparkle(near.x, near.y - 40, 8);
      } else {
        audio.play('jump');
        if (!this.tweens.isTweening(this.child)) this.tweens.add({ targets: this.child, y: this.child.y - 26, duration: 160, yoyo: true, ease: 'Quad.out' });
      }
    }
    if (bHit) {
      audio.play('back');
      if (this.result) goOn(this, this.result, 'album');
      else go(this, 'Carousel');
    }
  }

  private showName(place?: Place) {
    this.name.setVisible(Boolean(place));
    this.nameBox.clear();
    if (!place) return;
    this.name.setText(`${place.mission.number}  ${translate(place.mission.id, 'title')}`);
    const [half, y] = [this.name.width / 2 + 16, place.y - 124];
    const x = clamp(place.x, half + 10, WORLD - half - 10);
    this.name.setPosition(Math.round(x), y);
    this.nameBox.fillStyle(UI.border).fillRect(x - half - 3, y - 21, half * 2 + 6, 42).fillStyle(UI.card).fillRect(x - half, y - 18, half * 2, 36);
  }
}

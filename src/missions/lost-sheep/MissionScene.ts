import type Phaser from 'phaser';
import { clamp, type GameEvent } from '../../core/game.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { type Place, type SheepState } from './logic.ts';
import settings from './settings.json';

const SCREEN = 960;

/** Three gentle screens side by side. The camera follows the shepherd. */
export class MissionScene extends MissionView<SheepState> {
  private shepherd!: Sprite;
  private shadowUnder!: Phaser.GameObjects.Ellipse;
  private places = new Map<Place, Phaser.GameObjects.Image>();
  private shaking = new Map<Place, number>();
  private flock: Sprite[] = [];
  private friends: Sprite[] = [];

  build() {
    this.scene.add.image(0, 0, this.key('hills')).setOrigin(0).setScale(2).setDepth(-1000);
    this.flock = Array.from({ length: 13 }, (_, i) => this.place(this.sprite('core/sheep'), 330 + (i % 5) * 46 + (i % 2) * 14, 268 + Math.floor(i / 5) * 24));
    this.friends = ['woman', 'man', 'naomi', 'child'].map((name, i) => this.place(this.sprite(`core/${name}`), 90 + i * 62, 330 + (i % 2) * 34).setVisible(false));
    this.state.places.forEach((place) => this.places.set(place, this.place(this.sprite(`core/${place.kind}`), place.x, place.y).setScale(place.kind === 'bush' ? 2.5 : 3) as Phaser.GameObjects.Image));
    this.tracks();
    this.shadowUnder = this.shadow(40);
    this.shepherd = this.sprite('core/shepherd');
    this.scroll(1);
  }

  /** Small footprints lead from the flock to the sheep. */
  private tracks() {
    const { hiding } = this.state;
    const [from, steps] = [600, Math.floor((hiding.x - 600) / 70)];
    for (let i = 0; i < steps; i++) {
      const x = from + i * 70;
      this.scene.add.image(x, 360 + Math.sin(i * 0.8) * 26 + ((hiding.y - 360) * i) / steps, this.key('tracks')).setScale(2).setDepth(-900).setAlpha(0.8);
    }
  }

  update(seconds: number) {
    const { shepherd, carrying, help, hiding, done } = this.state;
    const moving = shepherd.moving && !this.state.story;
    this.place(this.shepherd, shepherd.x, shepherd.y);
    this.shadowUnder.setPosition(shepherd.x, shepherd.y - 2);
    if (carrying && this.shepherd.texture.key !== this.key('carrier')) this.shepherd.setTexture(this.key('carrier'));
    this.animate(this.shepherd, moving, shepherd.facing);

    this.flock.forEach((sheep, i) => sheep.setFrame(Math.floor(this.clock * 1.2 + i * 0.7) % 4 === 0 ? 1 : 0).setFlipX(i % 3 === 0));
    this.friends.forEach((friend, i) => friend.setVisible(carrying).setFrame(done && Math.floor(this.clock * 4 + i) % 2 ? 9 : 0));

    for (const [place, image] of this.places) {
      const left = Math.max(0, (this.shaking.get(place) ?? 0) - seconds);
      this.shaking.set(place, left);
      image.setX(place.x + Math.sin(left * 45) * left * 12);
      image.setTint(help && place === hiding && !carrying && this.glow > 0.6 ? 0xffffa0 : 0xffffff);
    }
    this.scroll(Math.min(1, seconds * 5));
  }

  private scroll(part: number) {
    const camera = this.scene.cameras.main;
    const goal = clamp(this.state.shepherd.x + this.state.shepherd.facing * 90 - SCREEN / 2, 0, settings.worldWidth - SCREEN);
    camera.scrollX += (goal - camera.scrollX) * part;
  }

  onEvent(event: GameEvent) {
    if (event.type === 'call') this.rings();
    if (event.type === 'shout') this.ring(event.x!, event.y!, 0xffffff, 60);
    if (event.type === 'rustle') this.rustle(event);
    if (event.type === 'home') this.flock.forEach((sheep) => this.scene.tweens.add({ targets: sheep, y: sheep.y - 14, duration: 180, yoyo: true, repeat: 5, delay: Math.random() * 300 }));
  }

  /** The call of the sheep: rings at the edge of the screen or at its bush, bigger when it is near. */
  private rings() {
    const { hiding, shepherd } = this.state;
    const left = this.scene.cameras.main.scrollX;
    const x = clamp(hiding.x, left + 40, left + SCREEN - 40);
    const size = clamp(150 - Math.abs(hiding.x - shepherd.x) / 14, 45, 150);
    for (let i = 0; i < 3; i++) this.scene.time.delayedCall(i * 220, () => this.ring(x, hiding.y - 40, 0xffe27a, size));
  }

  private ring(x: number, y: number, color: number, size: number) {
    const ring = this.scene.add.circle(x, y, size).setStrokeStyle(6, color).setScale(0.15).setDepth(3000);
    this.scene.tweens.add({ targets: ring, scale: 1, alpha: { from: 1, to: 0 }, duration: 900, onComplete: () => ring.destroy() });
  }

  private rustle(event: GameEvent) {
    const place = [...this.places.keys()].find((one) => one.x === event.x)!;
    this.shaking.set(place, 0.6);
    if (place === this.state.hiding) return;
    const index = [...this.places.keys()].indexOf(place) % 4;
    const guest = this.sprite('surprise', place.x, place.y - 30, index).setDepth(place.y + 1).setScale(3);
    const flies = index === 0;
    this.scene.tweens.add({ targets: guest, y: place.y - (flies ? 260 : 74), x: place.x + (flies ? 200 : 0), duration: flies ? 1500 : 320, ease: 'Quad.out' });
  }
}

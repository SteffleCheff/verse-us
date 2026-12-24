import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { label } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import type { Animal, Group, NoahState } from './logic.ts';
import settings from './settings.json';

const FAMILY = ['naomi', 'man', 'woman', 'harvester', 'ruth', 'gideon', 'woman'];

/** They pack food for the way while Noah brings the animals. */
const PACKING = [{ x: 420 }, { x: 520 }, { x: 838 }];

export class MissionScene extends MissionView<NoahState> {
  private noah!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private animals = new Map<Animal, { sprite: Sprite; snack: Sprite }>();
  private door!: Phaser.GameObjects.Image;
  private days: Phaser.GameObjects.Arc[] = [];
  private arrow!: Phaser.GameObjects.Triangle;
  private family: Sprite[] = [];
  private dark!: Phaser.GameObjects.Rectangle;
  private clouds: Phaser.GameObjects.Image[] = [];
  private weather = 0;

  build() {
    this.backdrop('ark');
    this.dark = this.scene.add.rectangle(480, 270, 960, 540, 0x26305a, 0).setDepth(-700);
    this.clouds = [0, 1, 2].map((i) => this.scene.add.image(0, 24 + i * 34, this.key('rain-cloud')).setScale(2).setDepth(-701));
    this.door = this.scene.add.image(646, 288, this.key('door')).setScale(2).setOrigin(0.5, 1).setDepth(-702).setVisible(false);
    this.under = this.shadow(40);
    this.noah = this.sprite('core/noah');
    this.arrow = this.scene.add.triangle(0, 0, 0, 0, 28, 0, 14, 20, 0xfff0a0).setStrokeStyle(3, 0x160906).setDepth(900);
    // Seven suns: the seven days pass with the groups that go in.
    label(this.scene, 122, 118, this.t('days'), 'text', { width: 200 }).setStroke('#0B1B4D', 5).setDepth(890);
    this.days = Array.from({ length: 7 }, (_, i) => this.scene.add.circle(50 + i * 24, 144, 8, 0x26407a).setStrokeStyle(3, 0x060d2b).setDepth(890));
    this.family = FAMILY.map((name, i) => this.place(this.sprite(`core/${name}`), i < PACKING.length ? PACKING[i].x : -40 - (i - PACKING.length) * 34, i < PACKING.length ? 322 : 400 + (i % 2) * 16));
  }

  get hero() {
    return this.noah;
  }

  update(seconds: number) {
    const { state } = this;
    const { noah, groups, inside } = state;
    if (inside < settings.groups.length) {
      this.place(this.noah, noah.x, noah.y);
      this.under.setPosition(noah.x, noah.y - 2);
      this.animate(this.noah, noah.moving && !state.story, noah.facing);
      this.family.forEach((person, i) => {
        person.setVisible(i < PACKING.length).setFlipX(i === 1);
        person.setFrame(!state.story && Math.floor(this.clock / 1.6 + i * 0.7) % 3 === 0 ? 6 + (Math.floor(this.clock * 4) % 3) : 0);
      });
    } else this.familyGoesIn(seconds);
    // Day by day more rain clouds come over the mountains.
    this.weather += (inside / settings.groups.length - this.weather) * Math.min(1, seconds);
    this.dark.setFillStyle(0x26305a, this.weather * 0.34);
    this.clouds.forEach((cloud, i) => cloud.setX(Math.round((-200 + this.weather * (330 - i * 90) + Math.sin(this.clock * 0.3 + i) * 8) / 2) * 2));

    const alive = new Set<Animal>();
    for (const group of groups) for (const animal of group.animals) this.showAnimal(group, animal, alive);
    for (const [animal, { sprite, snack }] of this.animals) {
      if (alive.has(animal)) continue;
      sprite.destroy();
      snack.destroy();
      this.animals.delete(animal);
    }
    this.days.forEach((day, i) => day.setFillStyle(i < Math.floor((inside / settings.groups.length) * 6) + (state.doorShut > 1.5 ? 1 : 0) ? 0xffd95a : 0x26407a));
    this.showArrow();
  }

  private showAnimal(group: Group, animal: Animal, alive: Set<Animal>) {
    alive.add(animal);
    if (!this.animals.has(animal)) {
      const name = !animal.female ? `core/${group.kind}` : group.kind === 'lion' ? 'core/lioness' : `${group.kind}-female`;
      this.animals.set(animal, { sprite: this.sprite(name), snack: this.sprite('snack') });
    }
    const { sprite, snack } = this.animals.get(animal)!;
    // On the ramp they get a little smaller with every step.
    const up = group.phase === 'boarding' && animal.y < 372 ? Math.max(0.7, 1 - (372 - animal.y) / 240) : 1;
    const hop = group.phase === 'waiting' ? Math.max(0, Math.sin(this.clock * 5 + animal.x)) * 4 : 0;
    this.place(sprite, animal.x, animal.y - hop, animal.y).setScale(2 * up).setFlipX(animal.facing < 0);
    const moving = animal.moving && !this.state.story;
    sprite.setFrame(moving ? 2 + (Math.floor(this.clock * 9 + Math.abs(animal.x) * 0.01) % 4) : Math.floor(this.clock * 1.5 + Math.abs(animal.x)) % 2);
    snack.setVisible(animal.nibbling).setPosition(animal.x + animal.facing * 26, animal.y + 2).setDepth(animal.y + 1);
    if (animal.nibbling) sprite.setAngle(Math.sin(this.clock * 6) * 3);
    else sprite.setAngle(0);
  }

  /** Shows where to go next: to the waiting animals, to the ramp or to an animal that stopped. */
  private showArrow() {
    const { groups, story, help, inside } = this.state;
    const leading = groups.find((group) => group.phase === 'following');
    const nibbler = leading?.animals.find((animal) => animal.nibbling);
    const waiting = groups.find((group) => group.phase === 'waiting');
    const goal = nibbler ?? (leading ? { x: 646, y: 372 } : waiting?.spot);
    this.arrow.setVisible(Boolean(goal) && !story && inside < settings.groups.length);
    if (goal) this.arrow.setPosition(goal.x, goal.y - 84 + Math.sin(this.clock * 6) * 7).setScale(help ? 1.7 : 1);
  }

  /** Noah and his family, eight people, go in as well. Then the door is shut. */
  private familyGoesIn(seconds: number) {
    [this.noah, ...this.family].forEach((person, i) => {
      person.setVisible(person.y > 292);
      // Those who packed the food go first.
      const start = this.state.doorShut > (i && i <= PACKING.length ? i * 0.35 : 0);
      if (!start) return;
      const [dx, dy] = [646 - person.x, (Math.abs(646 - person.x) > 30 ? 384 : 286) - person.y];
      const length = Math.hypot(dx, dy) || 1;
      const step = Math.min(length, 330 * seconds);
      this.place(person, person.x + (dx / length) * step, person.y + (dy / length) * step);
      this.animate(person, true, Math.sign(dx) || 1, 10);
    });
    this.under.setVisible(false);
    if (this.state.done) this.door.setVisible(true);
  }

  onEvent(event: GameEvent) {
    if (event.type !== 'call') return;
    const ring = this.scene.add.circle(event.x!, event.y!, 90).setStrokeStyle(5, 0xffffff).setScale(0.2).setDepth(900);
    this.scene.tweens.add({ targets: ring, scale: 1, alpha: 0, duration: 600, onComplete: () => ring.destroy() });
  }
}

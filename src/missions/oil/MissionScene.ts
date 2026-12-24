import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { POUR, type Jar, type OilState } from './logic.ts';

const FRAME = { small: 0, medium: 1, large: 2 };
/** Height of each jar on the screen, and the width of its opening. */
const HEIGHT = { small: 40, medium: 52, large: 64 };
const OPENING = { small: 16, medium: 20, large: 26 };

export class MissionScene extends MissionView<OilState> {
  readonly storyY = 116;
  private mother!: Sprite;
  private child!: Sprite;
  private brother!: Sprite;
  private jars: Sprite[] = [];
  private shadows: Phaser.GameObjects.Ellipse[] = [];
  private oil!: Phaser.GameObjects.Graphics;
  private arrow!: Phaser.GameObjects.Triangle;

  build() {
    this.backdrop('room');
    this.mother = this.sprite('mother', POUR.x - 62, POUR.y + 6).setDepth(POUR.y - 2);
    this.shadows = [this.shadow(40), this.shadow(30), this.shadow(30)];
    this.shadows[0].setPosition(POUR.x - 64, POUR.y + 4);
    this.jars = this.state.jars.map(({ size }) => this.sprite('jars', 0, 0, FRAME[size]));
    this.child = this.sprite('son');
    this.brother = this.sprite('brother');
    this.oil = this.scene.add.graphics().setDepth(POUR.y + 1);
    this.arrow = this.scene.add.triangle(0, 0, 0, 0, 18, 0, 9, 12, 0xf6cf55).setStrokeStyle(3, 0x160906).setDepth(900);
  }

  get hero() {
    return this.child;
  }

  update() {
    const { child, brother, jars, pouring, story, done } = this.state;
    const carries = (who: Jar['at']) => jars.some(({ at }) => at === who);
    [
      { sprite: this.child, who: child, busy: carries('child') },
      { sprite: this.brother, who: brother, busy: carries('brother') },
    ].forEach(({ sprite, who, busy }, i) => {
      this.place(sprite, who.x, who.y);
      this.animate(sprite, who.moving && !story, who.facing, 10);
      if (busy && !who.moving) sprite.setFrame(8);
      this.shadows[i + 1].setPosition(who.x, who.y - 2);
      if (!done) return;
      // Every jar is full: both sons hop for joy beside their mother.
      const hop = Math.round(Math.abs(Math.sin(this.clock * 5 + i * 1.4)) * 7) * 2;
      this.place(sprite, POUR.x - 10 + i * 56, POUR.y - 6 - hop).setFrame(hop > 4 ? 9 : 0).setFlipX(true);
      this.shadows[i + 1].setPosition(sprite.x, POUR.y - 8);
    });

    const atMother = jars.find(({ at }) => at === 'mother');
    this.mother.setFrame((pouring ? 2 : 0) + (Math.floor(this.clock * (pouring ? 6 : 1.5)) % 2));

    this.jars.forEach((sprite, i) => {
      const jar = jars[i];
      const carrier = jar.at === 'child' ? child : jar.at === 'brother' ? brother : null;
      sprite.setFrame(FRAME[jar.size] + (jar.full ? 3 : 0)).setScale(2);
      if (carrier) this.place(sprite, carrier.x + carrier.facing * 20, carrier.y - 14 - (carrier.moving ? Math.abs(Math.sin(this.clock * 12)) * 4 : 0), carrier.y + 1);
      else this.place(sprite, jar.x, jar.y + 4);
    });
    this.drawOil(atMother, pouring);

    // Help: an arrow over the next thing.
    const mine = jars.find(({ at }) => at === 'child');
    const next = jars.find(({ at }) => at === 'waiting');
    const goal = mine ? (mine.full ? { x: 800, y: 400 } : POUR) : (atMother ?? next);
    this.arrow.setVisible(this.state.help && Boolean(goal) && !story);
    if (goal) this.arrow.setPosition(goal.x, goal.y - 96 + this.glow * 10);
  }

  /** Oil in the air, and a window in the jar that shows how high it stands. */
  private drawOil(jar: Jar | undefined, pouring: boolean) {
    const g = this.oil.clear();
    if (!jar) return;
    const height = HEIGHT[jar.size];
    const opening = OPENING[jar.size];
    const top = POUR.y + 4 - height;
    if (pouring) {
      g.fillStyle(0xf0ae1e).fillRect(POUR.x - 3, POUR.y - 62, 6, 62 - height + 10);
      g.fillStyle(0xfff2b0).fillRect(POUR.x - 1, POUR.y - 62 + (Math.floor(this.clock * 20) % 4) * 3, 2, 10);
    }
    const [x, w, h] = [POUR.x + 46, 26, 84];
    const y = POUR.y - 4;
    const level = Math.min(1.08, jar.level);
    const near = jar.level > 0.86 && jar.level <= 1.04;
    g.fillStyle(0x160906).fillRect(x - 5, y - h - 13, w + 10, h + 18);
    g.fillStyle(0xf8ddae).fillRect(x - 2, y - h - 10, w + 4, h + 12);
    g.fillStyle(0x4b2a1a).fillRect(x, y - h - 8, w, h + 8);
    g.fillStyle(0xf0ae1e).fillRect(x, y - h * level, w, h * level);
    g.fillStyle(0xffd75a).fillRect(x, y - h * level, w, Math.min(4, h * level));
    // The rim: this is where to let go.
    g.fillStyle(near ? 0xffffff : 0x6db33f).fillRect(x - 10, y - h - 2, w + 20, 5);
    g.fillTriangle(x + w + 24, y - h - 9, x + w + 24, y - h + 9, x + w + 11, y - h);
    if (jar.full) g.fillStyle(0xffd75a).fillRect(POUR.x - opening / 2, top + 1, opening, 3);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'rim') this.scene.tweens.add({ targets: this.oil, alpha: { from: 0.4, to: 1 }, duration: 160 });
    if (event.type === 'call') {
      const ring = this.scene.add.circle(event.x, event.y, 14).setStrokeStyle(4, 0xffffff).setDepth(895);
      this.scene.tweens.add({ targets: ring, scale: 5, alpha: 0, duration: 450, onComplete: () => ring.destroy() });
    }
  }
}

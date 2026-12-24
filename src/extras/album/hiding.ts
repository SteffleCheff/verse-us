import type Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { pin } from '../../core/pin.ts';
import { panel } from '../../core/ui.ts';

const BUSHES = [[60, 480], [290, 356], [560, 366], [715, 378], [880, 404], [1226, 388], [1284, 496], [1510, 392]];
const ANIMALS = [['fox', 'rustle'], ['rabbit', 'jump'], ['gazelle', 'jump'], ['bear', 'bear'], ['lioness', 'lion'], ['donkey', 'jump']];
const REACH = 62;

/** Six animals hide in eight bushes, somewhere else at every visit. Only a rustling bush gives them away. */
export class Hiding {
  private bushes: { bush: Phaser.GameObjects.Sprite; animal?: Phaser.GameObjects.Sprite; kind: number; found: boolean }[];
  private signs: Phaser.GameObjects.Sprite[];

  constructor(
    private scene: Phaser.Scene,
    private whenAllFound: () => void,
  ) {
    const mixed = BUSHES.map((place) => ({ place, order: Math.random() })).sort((a, b) => a.order - b.order);
    this.bushes = mixed.map(({ place: [x, y] }, kind) => ({
      bush: scene.add.sprite(x, y, 'core/bush').setScale(2).setOrigin(0.5, 1).setDepth(y),
      animal: ANIMALS[kind] && scene.add.sprite(x, y - 4, `core/${ANIMALS[kind][0]}`).setScale(2).setOrigin(0.5, 1).setDepth(y - 1).setVisible(false),
      kind,
      found: false,
    }));
    this.signs = ANIMALS.map(([look], i) => scene.add.sprite(480 + (i - 2.5) * 62, 511, `core/${look}`).setScale(1.4).setTint(0x3a6cc0));
    pin(scene.add.container(0, 0, [panel(scene, 480, 510, 400, 50, { cut: 8, alpha: 0.9 }), ...this.signs]).setDepth(2900));
  }

  near(x: number, y: number) {
    return this.bushes.find(({ bush }) => Math.hypot(bush.x - x, (bush.y - y) * 1.4) < REACH);
  }

  /** Looks into the bush next to the child. False if there is none. */
  look(x: number, y: number) {
    const spot = this.near(x, y);
    if (!spot) return false;
    this.shake(spot.bush);
    audio.play('rustle');
    const { animal, kind } = spot;
    if (!animal || spot.found) return true;
    spot.found = true;
    audio.play(ANIMALS[kind][1]);
    audio.play('star');
    this.signs[kind].clearTint();
    this.scene.tweens.add({ targets: this.signs[kind], scale: { from: 2.4, to: 1.4 }, duration: 350, ease: 'Back.out' });
    animal.setVisible(true).setDepth(spot.bush.depth + 1);
    this.scene.tweens.add({ targets: animal, y: animal.y - 60, duration: 220, yoyo: true, ease: 'Quad.out' });
    this.scene.tweens.add({ targets: animal, x: animal.x + 66, duration: 440 });
    if (this.bushes.every((one) => one.found || !one.animal)) this.scene.time.delayedCall(700, this.whenAllFound);
    return true;
  }

  update(time: number) {
    this.bushes.forEach(({ bush, animal, found }, i) => {
      if (!animal) return;
      if (found) animal.setFrame(Math.floor(time / 600 + i * 0.4) % 2);
      // Now and then the bush rustles.
      else if (Math.floor(time / 100) % 37 === i * 5) this.shake(bush);
    });
  }

  private shake(bush: Phaser.GameObjects.Sprite) {
    if (this.scene.tweens.isTweening(bush)) return;
    this.scene.tweens.add({ targets: bush, angle: { from: -5, to: 5 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => bush.setAngle(0) });
    for (let i = 0; i < 4; i++) {
      const leaf = this.scene.add.rectangle(bush.x - 20 + i * 14, bush.y - 44, 6, 4, i % 2 ? 0x7dc84a : 0x2f7f33).setDepth(bush.depth + 1);
      this.scene.tweens.add({ targets: leaf, y: leaf.y - 14 + (i % 3) * 8, x: leaf.x + (i - 1.5) * 10, angle: 120, alpha: 0, duration: 550, onComplete: () => leaf.destroy() });
    }
  }
}

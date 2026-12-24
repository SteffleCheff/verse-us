import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { label, roundButton } from '../../core/ui.ts';
import { MissionView, PERSON, type Sprite } from '../../core/view.ts';
import type { GideonState, Man } from './logic.ts';

const BIG = 3;
const LOOKS = ['harvester', 'man', 'harvester2', 'soldier', 'nehemiah'];
const MOUTH = 10;
const KNEEL = 11;

export class MissionScene extends MissionView<GideonState> {
  private gideon!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private drinker!: Sprite;
  private current?: Man;
  private staying: Sprite[] = [];
  private going: Sprite[] = [];
  private bubbles!: Phaser.GameObjects.Container;
  private ripple!: Phaser.GameObjects.Ellipse;

  build() {
    this.backdrop('spring');
    this.under = this.shadow(56);
    this.gideon = this.sprite('core/gideon').setScale(BIG);
    this.drinker = this.sprite('core/man').setScale(BIG);
    this.ripple = this.scene.add.ellipse(0, 0, 60, 14).setStrokeStyle(3, 0xabd0f9).setDepth(395);
    // Waiting men at the back, and a place on each side for those who have drunk.
    for (let i = 0; i < 7; i++) this.place(this.sprite(`core/${LOOKS[i % 5]}`), 370 + i * 36, 184 + (i % 2) * 10).setFlipX(i % 2 === 0);
    this.staying = this.group(806);
    this.going = this.group(60);
    this.buildBubbles();
  }

  private group(x: number) {
    return Array.from({ length: 6 }, (_, i) => this.place(this.sprite(`core/${LOOKS[(i + 2) % 5]}`), x + (i % 3) * 40, 250 + Math.floor(i / 3) * 44).setVisible(false).setFlipX(x > 480));
  }

  /** Small pictures that show which button means what. */
  private buildBubbles() {
    const picture = (frame: number, x: number) => this.sprite('core/man', x, 34, frame);
    const g = this.scene.add.graphics();
    g.fillStyle(0x0b1b4d, 0.86).fillRoundedRect(-150, -46, 140, 92, 12).fillRoundedRect(10, -46, 140, 92, 12);
    const stars = [roundButton(this.scene, -118, 0, 'a', 18), roundButton(this.scene, 42, 0, 'b', 18)];
    this.bubbles = this.scene.add.container(480, 136, [g, picture(MOUTH, -56), picture(KNEEL, 100), ...stars]).setDepth(800);
  }

  update() {
    const { gideon, man, story, staying, leaving, number, help } = this.state;
    this.place(this.gideon, gideon.x, gideon.y);
    this.under.setPosition(gideon.x, gideon.y - 2);
    this.animate(this.gideon, gideon.moving && !story, gideon.facing);

    if (man !== this.current) {
      this.current = man;
      this.drinker.setTexture(`core/${LOOKS[number % LOOKS.length]}`);
    }
    this.place(this.drinker, man.x, man.y).setVisible(!this.state.done);
    if (man.phase === 'drinking') this.drinker.setFrame(this.drinking(man)).setFlipX(false);
    else this.animate(this.drinker, !story, man.phase === 'leaving' && !man.laps ? -1 : man.spot < 480 && man.phase === 'coming' ? -1 : 1);

    const part = (this.clock * 1.2) % 1;
    this.ripple.setVisible(man.phase === 'drinking').setPosition(man.x + 34, 402).setScale(0.5 + part).setAlpha(1 - part);
    this.staying.forEach((sprite, i) => sprite.setVisible(i < staying).setFrame(this.state.done && Math.floor(this.clock * 4 + i) % 2 ? 9 : 0));
    this.going.forEach((sprite, i) => sprite.setVisible(i < leaving));
    this.bubbles.setVisible(!story).setScale(help ? 1 + this.glow * 0.08 : 1);
  }

  /** Everyone first bends down in the same way. Then he laps from his hand, or he kneels. */
  private drinking(man: Man) {
    if (man.time < man.hesitation) return PERSON.pick[Math.floor(this.clock * 3) % 2];
    if (!man.laps) return KNEEL;
    return Math.floor(this.clock * 1.8) % 3 === 0 ? PERSON.pick[1] : MOUTH;
  }

  onEvent(event: GameEvent) {
    if (!event.type) return;
    const words = label(this.scene, event.x!, event.y!, this.t(event.type), 'text', { width: 420 }).setStroke('#0B1B4D', 7).setDepth(900);
    this.scene.tweens.add({ targets: words, y: event.y! - 26, alpha: { from: 1, to: 0 }, delay: 700, duration: 600, onComplete: () => words.destroy() });
  }
}

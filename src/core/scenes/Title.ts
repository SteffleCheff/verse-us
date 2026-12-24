import Phaser from 'phaser';
import { audio } from '../audio.ts';
import { addExtras } from '../extras.ts';
import { t } from '../i18n.ts';
import { input, type Controls } from '../input.ts';
import { arrive, buttonBar, go, label, landscape, leaving, panel, roundButton } from '../ui.ts';
import { startLogo } from '../logo.ts';
import { pair } from '../together.ts';

export class Title extends Phaser.Scene {
  private prompt!: Phaser.GameObjects.Container;
  private moveLogo!: (time: number) => void;
  private age = 0;
  /** How long A or B is down, and whether both were down together. */
  private held = 0;
  private both = false;
  private pressed: 'Carousel' | 'Language' | null = null;
  private moveExtras!: (seconds: number) => void;

  constructor() {
    super('Title');
  }

  create() {
    arrive(this);
    pair.on = false;
    this.age = this.held = 0;
    this.both = false;
    this.pressed = null;
    landscape(this);
    this.moveLogo = startLogo(this);
    panel(this, 480, 332, 380, 46, { cut: 10 });
    label(this, 480, 331, t('subtitle'), 'text', { width: 350, height: 36 });
    this.prompt = this.add.container(480, 410, [
      roundButton(this, -88, 0, 'a', 22),
      label(this, 24, 0, t('press.a'), 'name', { width: 260 }).setStroke('#0B1B4D', 8),
    ]);
    buttonBar(this, 480, 494, 'b', t('language'), 220);
    this.moveExtras = addExtras('title', this);
    audio.loop('menu');
    audio.setMusicLevel(1);
  }

  update(_time: number, delta: number) {
    this.age += delta / 1000;
    this.moveLogo(this.age);
    this.prompt.setAlpha(this.age % 1 < 0.7 ? 1 : 0.5);
    if (leaving(this)) return;
    this.moveExtras(delta / 1000);
    this.choose(input.now, delta / 1000);
  }

  /** Waits a moment, because A and B together open the menu for the guide. */
  private choose({ a, b, aHit, bHit }: Controls, seconds: number) {
    if (aHit || bHit) {
      audio.unlock();
      this.pressed = aHit ? 'Carousel' : 'Language';
    }
    if (a && b) this.both = true;
    this.held = a || b ? this.held + seconds : 0;
    if (this.pressed && !this.both && (this.held === 0 || this.held > 0.35)) {
      audio.play('confirm');
      go(this, this.pressed);
    }
    if (!a && !b) {
      this.pressed = null;
      this.both = false;
    }
  }
}

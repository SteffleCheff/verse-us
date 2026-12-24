import Phaser from 'phaser';
import { audio } from '../audio.ts';
import { t } from '../i18n.ts';
import { input } from '../input.ts';
import { arrive, buttonBar, go, label, landscape, leaving, panel, roundButton } from '../ui.ts';
import { startLogo } from '../logo.ts';

export class Title extends Phaser.Scene {
  private prompt!: Phaser.GameObjects.Container;
  private moveLogo!: (time: number) => void;
  private age = 0;

  constructor() {
    super('Title');
  }

  create() {
    arrive(this);
    this.age = 0;
    landscape(this);
    this.moveLogo = startLogo(this);
    panel(this, 480, 332, 380, 46, { cut: 10 });
    label(this, 480, 331, t('subtitle'), 'text', { width: 350, height: 36 });
    this.prompt = this.add.container(480, 410, [
      roundButton(this, -88, 0, 'a', 22),
      label(this, 24, 0, t('press.a'), 'name', { width: 260 }).setStroke('#0B1B4D', 8),
    ]);
    buttonBar(this, 480, 494, 'b', t('language'), 220);
    audio.loop('menu');
    audio.setMusicLevel(1);
  }

  update(_time: number, delta: number) {
    this.age += delta / 1000;
    this.moveLogo(this.age);
    this.prompt.setScale(1 + 0.03 * Math.sin(this.age * 4));
    if (leaving(this)) return;
    if (input.now.aHit || input.now.bHit) {
      audio.unlock();
      audio.play('confirm');
      go(this, input.now.aHit ? 'Carousel' : 'Language');
    }
  }
}

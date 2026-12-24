import Phaser from 'phaser';
import { audio } from '../audio.ts';
import { languages, textsOf } from '../i18n.ts';
import { input } from '../input.ts';
import { Ring, pose } from '../ring.ts';
import { save, saved } from '../storage.ts';
import { UI } from '../palette.ts';
import { arrive, drawPanel, go, label, landscape, leaving, roundButton } from '../ui.ts';

const ownNames = { de: 'Deutsch', en: 'English', it: 'Italiano', es: 'Español', ru: 'Русский' };

/** Five large signs, each in its own language, turned like the carousel. */
export class Language extends Phaser.Scene {
  private ring!: Ring;
  private signs: Phaser.GameObjects.Container[] = [];
  private back = 'Title';

  constructor() {
    super('Language');
  }

  create(data: { back?: string }) {
    arrive(this);
    this.back = data.back ?? 'Title';
    landscape(this);
    this.ring = new Ring(languages.length, languages.indexOf(saved.language));
    this.signs = languages.map((language) => {
      const g = this.add.graphics();
      drawPanel(g, 0, 0, 420, 200, { cut: 18 });
      const russian = language === 'ru';
      const name = label(this, 0, -24, ownNames[language], 'name', { size: 74, russian });
      const line = label(this, 0, 54, String(textsOf('core', language).subtitle ?? ''), 'text', {
        width: 380,
        color: UI.soft,
        russian,
      });
      return this.add.container(0, 0, [g, name, line]);
    });
    roundButton(this, 480, 470, 'a', 26);
  }

  update(_time: number, delta: number) {
    if (this.ring.update(input.now.x, delta / 1000)) audio.play('turn');
    this.signs.forEach((sign, i) => {
      const place = pose(this.ring.offset(i));
      sign.setPosition(Math.round(place.x), 250).setScale(place.scale).setDepth(place.depth).setVisible(place.visible);
      sign.setAlpha(1 - place.shade * 0.6);
    });
    if (leaving(this)) return;
    if (input.now.aHit) {
      save({ language: languages[this.ring.selected] });
      audio.play('confirm');
      go(this, this.back);
    } else if (input.now.bHit) {
      audio.play('back');
      go(this, this.back);
    }
  }
}

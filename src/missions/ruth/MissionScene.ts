import type { GameEvent } from '../../core/game.ts';
import { MissionView, PERSON, type Sprite } from '../../core/view.ts';
import { FIELD, JARS, type RuthState } from './logic.ts';
import settings from './settings.json';

/** Shows the barley field. The rules are in logic.ts. */
export class MissionScene extends MissionView<RuthState> {
  private ruth!: Sprite;
  private ruthShadow!: Phaser.GameObjects.Ellipse;
  private carried!: Sprite;
  private bigBasket!: Sprite;
  private harvesters: { sprite: Sprite; shadow: Phaser.GameObjects.Ellipse }[] = [];
  private ears = new Map<object, Sprite>();
  private light!: Phaser.GameObjects.Rectangle;
  private ring!: Phaser.GameObjects.Ellipse;
  private boaz!: Sprite;
  private naomi!: Sprite;
  private evening!: Phaser.GameObjects.Image;
  private shaking = 0;

  build() {
    this.backdrop('field');
    this.place(this.sprite('core/tree'), 66, 226);
    [0, 30].forEach((x) => this.place(this.sprite('core/jar'), JARS.x + x, JARS.y + x / 3));
    this.state.bundles.forEach((bundle) => this.place(this.sprite('bundle'), bundle.x, bundle.y + 14));

    this.harvesters = ['harvester', 'harvester2', 'harvester'].map((name) => ({ sprite: this.sprite(`core/${name}`), shadow: this.shadow() }));
    this.boaz = this.sprite('core/boaz').setVisible(false);
    this.ruthShadow = this.shadow();
    this.ruth = this.sprite('core/ruth');
    this.carried = this.sprite('basket');
    this.ring = this.scene.add.ellipse(0, 0, 58, 28).setStrokeStyle(4, 0xffffff).setDepth(-400);
    this.light = this.scene.add.rectangle(480, 270, 960, 540, 0xf08030, 0).setDepth(2000);
    this.bigBasket = this.sprite('basket-big', 170, 104).setDepth(2100);

    this.evening = this.backdrop('evening').setDepth(2200).setVisible(false);
    this.naomi = this.sprite('core/naomi', 560, 396).setFlipX(true).setDepth(2300).setVisible(false);
  }

  get hero() {
    return this.ruth;
  }

  update(seconds: number) {
    const { state } = this;
    if (this.evening.visible) return this.updateEvening(seconds);

    state.harvesters.forEach((harvester, i) => {
      const { sprite, shadow } = this.harvesters[i];
      this.place(sprite, harvester.x, harvester.y);
      shadow.setPosition(harvester.x, harvester.y - 2);
      // Bending down now and then looks like cutting.
      const cutting = (this.clock + i * 0.7) % 2 < 0.7;
      if (cutting) sprite.setFrame(PERSON.pick[(this.clock + i * 0.7) % 2 < 0.35 ? 0 : 1]).setFlipX(harvester.direction < 0);
      else this.animate(sprite, !state.story, harvester.direction, 5);
    });

    this.showEars();
    this.showRuth(seconds);

    const full = state.basket / settings.ears;
    this.bigBasket.setFrame(Math.min(4, Math.ceil(full * 4)));
    this.light.setFillStyle(full > 0.5 ? 0xe8702a : 0xfff0c0, full > 0.5 ? (full - 0.5) * 0.5 : 0.12 * (1 - full * 2));
  }

  onEvent(event: GameEvent) {
    if (event.type === 'shake') this.shaking = 0.5;
    if (event.type === 'meal') this.place(this.boaz.setVisible(true), Math.min(FIELD.right, this.state.ruth.x + 90), this.state.ruth.y).setFlipX(true);
    if (event.type === 'evening') {
      this.evening.setVisible(true);
      this.naomi.setVisible(true);
      this.ruth.setPosition(180, 396).setDepth(2300);
      this.carried.setDepth(2301).setFrame(4);
      this.boaz.setVisible(false);
      this.light.setVisible(false);
    }
  }

  private showEars() {
    const { ears } = this.state;
    for (const [ear, sprite] of this.ears) {
      if (ears.includes(ear as (typeof ears)[number])) continue;
      sprite.destroy();
      this.ears.delete(ear);
    }
    for (const ear of ears) {
      const sprite = this.ears.get(ear) ?? this.sprite('ear').setOrigin(0.5);
      this.ears.set(ear, sprite);
      const falling = Math.max(0, 0.4 - ear.age) * 70;
      this.place(sprite, ear.x, ear.y - falling, ear.y - 20);
      sprite.setFrame(Math.floor(this.clock * 3 + ear.x) % 4 === 0 ? 1 : 0);
    }
    // The hint: a ring around the nearest ear.
    const target = [...ears].sort((a, b) => Math.hypot(a.x - this.state.ruth.x, a.y - this.state.ruth.y) - Math.hypot(b.x - this.state.ruth.x, b.y - this.state.ruth.y))[0];
    this.ring.setVisible(this.state.help && Boolean(target));
    if (target) this.ring.setPosition(target.x, target.y).setAlpha(this.glow).setScale(1 + this.glow * 0.3);
  }

  private showRuth(seconds: number) {
    const { ruth, story } = this.state;
    this.shaking = Math.max(0, this.shaking - seconds);
    const shake = Math.sin(this.shaking * 40) * this.shaking * 8;
    this.place(this.ruth, ruth.x + shake, ruth.y);
    this.ruthShadow.setPosition(ruth.x, ruth.y - 2);
    if (ruth.picking > 0) this.ruth.setFrame(PERSON.pick[ruth.picking > 0.12 ? 1 : 0]).setFlipX(ruth.facing < 0);
    else if (ruth.drinking > 0) this.ruth.setFrame(PERSON.pick[2]);
    else this.animate(this.ruth, ruth.moving && !story, ruth.facing, ruth.quick > 0 ? 13 : 8);
    this.place(this.carried, ruth.x - ruth.facing * 18 + shake, ruth.y - 14, ruth.y + 1).setFrame(this.bigBasket.frame.name);
    if (this.boaz.visible) {
      this.boaz.setFrame(story ? 8 : 0);
      if (!story) this.boaz.setVisible(false);
    }
  }

  private updateEvening(seconds: number) {
    const arrived = this.ruth.x >= 480;
    if (!arrived) this.ruth.x += 90 * seconds;
    this.animate(this.ruth, !arrived, 1);
    this.carried.setPosition(this.ruth.x + (arrived ? 26 : -18), this.ruth.y - (arrived ? 0 : 14));
    this.naomi.setFrame(arrived && Math.floor(this.clock * 2) % 2 ? 9 : 0);
  }
}

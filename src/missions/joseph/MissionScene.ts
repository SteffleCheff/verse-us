import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { bigWord } from '../../core/ui.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { GRANARY, YEARS, isGood, type JosephState } from './logic.ts';
import settings from './settings.json';

const LOOKS = ['woman', 'man', 'naomi', 'harvester2', 'shepherd'];
/** The opening of the granary, through which the grain can be seen. */
const HEAP = { x: 748, bottom: 366, width: 104, height: 156, full: 40 };

export class MissionScene extends MissionView<JosephState> {
  readonly storyY = 186;
  private dry!: Phaser.GameObjects.Image;
  private joseph!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private servant!: Sprite;
  private sheaves: Phaser.GameObjects.Image[] = [];
  private sacks: Phaser.GameObjects.Image[] = [];
  private servantSacks: Phaser.GameObjects.Image[] = [];
  private people: { parent: Sprite; child: Sprite; bubble: Phaser.GameObjects.Image }[] = [];
  private heap!: Phaser.GameObjects.Graphics;
  private signs: Sprite[] = [];
  private counter!: Phaser.GameObjects.Text;

  build() {
    const { add } = this.scene;
    const image = (name: string) => add.image(0, 0, this.key(name)).setScale(2).setOrigin(0.5, 1).setVisible(false);
    this.backdrop('field');
    this.dry = this.backdrop('dry').setDepth(-999).setAlpha(0);
    add.image(GRANARY.x, GRANARY.y + 12, this.key('granary')).setScale(2).setOrigin(0.5, 1).setDepth(300);
    this.heap = add.graphics().setDepth(290);
    this.sheaves = Array.from({ length: settings.sheaves }, () => image('sheaf'));
    this.sacks = Array.from({ length: settings.carry }, () => image('sack'));
    this.servantSacks = Array.from({ length: settings.servantCarry }, () => image('sack'));
    this.people = Array.from({ length: Math.max(...settings.families) }, () => ({ parent: this.sprite('core/woman'), child: this.sprite('core/child'), bubble: image('bubble') }));
    this.under = this.shadow();
    this.servant = this.sprite('core/servant');
    this.joseph = this.sprite('joseph');
    this.signs = Array.from({ length: YEARS }, (_, i) => this.sprite('years', 480 + (i - (YEARS - 1) / 2) * 44, 126).setDepth(880));
    this.counter = bigWord(this.scene, 480, 34, '').setDepth(880);
  }

  get hero() {
    return this.joseph;
  }

  update(seconds: number) {
    const { joseph, servant, sheaves, carried, stock, families, year, story, done, clock } = this.state;
    const good = isGood(this.state);
    this.dry.setAlpha(Math.min(1, Math.max(0, this.dry.alpha + (good ? -seconds : seconds) * 0.8)));
    const shown = Math.min(year, YEARS - 1);
    this.counter.setText(this.t(good ? 'year.good' : 'year.hungry', { year: (shown % settings.goodYears) + 1 }));
    this.counter.setColor(good ? '#FFE27A' : '#F2B48A');
    this.signs.forEach((sign, i) => sign.setFrame(i < settings.goodYears ? 0 : 1).setAlpha(i <= shown ? 1 : 0.4).setY(i === shown && !done ? 126 - Math.round(this.glow * 2) * 2 : 126));

    this.place(this.joseph, joseph.x, joseph.y);
    this.under.setPosition(joseph.x, joseph.y - 2);
    this.animate(this.joseph, joseph.moving && !story, joseph.facing, 12);
    this.pile(this.sacks, carried, joseph.x, joseph.y);
    this.place(this.servant, servant.x, servant.y);
    this.animate(this.servant, servant.moving && !story, servant.facing, 13);
    this.pile(this.servantSacks, servant.carried, servant.x, servant.y);

    // The last seconds of a good year: what still lies there is about to be gone.
    const late = good && clock > settings.goodSeconds - 1.6;
    this.sheaves.forEach((image, i) => {
      const sheaf = sheaves[i];
      image.setVisible(Boolean(sheaf));
      if (sheaf) image.setPosition(Math.round(sheaf.x), Math.round(sheaf.y)).setDepth(sheaf.y).setAlpha(late ? this.glow : 1);
    });
    this.people.forEach(({ parent, child, bubble }, i) => {
      const family = families[i];
      [parent, child].forEach((one) => one.setVisible(Boolean(family)));
      bubble.setVisible(Boolean(family) && !family.fed && !done);
      if (!family) return;
      const moving = Math.hypot(family.goal.x - family.x, family.goal.y - family.y) > 2 && !story;
      const facing = family.fed ? -1 : 1;
      parent.setTexture(`core/${LOOKS[family.look]}`);
      this.place(parent, family.x, family.y);
      this.place(child, family.x - 34, family.y + 4);
      this.animate(parent, moving, facing, 10);
      this.animate(child, moving, facing, 12);
      bubble.setPosition(Math.round(family.x), Math.round(family.y) - 74 - Math.round(this.glow * 2) * 2).setDepth(family.y + 1);
    });

    const high = Math.round((Math.min(1, stock / HEAP.full) * HEAP.height) / 2) * 2;
    this.heap.clear().fillStyle(0x2a1a16).fillRect(HEAP.x, HEAP.bottom - HEAP.height, HEAP.width, HEAP.height);
    this.heap.fillStyle(0xd28216).fillRect(HEAP.x, HEAP.bottom - high, HEAP.width, high).fillStyle(0xfbbd28).fillRect(HEAP.x, HEAP.bottom - high, HEAP.width, Math.min(high, 8));
    this.heap.fillStyle(0xfcda4f);
    for (let i = 0; i < 40; i++) {
      const up = 12 + ((i * 38) % HEAP.height);
      if (up < high) this.heap.fillRect(HEAP.x + ((i * 46) % (HEAP.width - 4)), HEAP.bottom - up, 4, 2);
    }
  }

  private pile(sacks: Phaser.GameObjects.Image[], count: number, x: number, y: number) {
    sacks.forEach((sack, i) => sack.setVisible(i < count).setPosition(Math.round(x), Math.round(y) - 62 - i * 18).setDepth(y + 1));
  }

  onEvent(event: GameEvent) {
    if (event.type === 'famine') this.scene.cameras.main.flash(700, 120, 70, 30);
    if (event.type === 'call') this.scene.tweens.add({ targets: this.counter, alpha: { from: 0.4, to: 1 }, duration: 200 });
  }
}

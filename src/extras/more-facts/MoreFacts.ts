import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { cardPicture } from '../../core/card.ts';
import { goOn, shownMissions, type GameResult } from '../../core/extras.ts';
import { scripture, t, translate } from '../../core/i18n.ts';
import { input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { arrive, drawPanel, label, landscape, leaving, roundButton } from '../../core/ui.ts';

/** A bird brings a card from another story. The stick swings it. */
export class MoreFacts extends Phaser.Scene {
  private result!: GameResult;
  private card!: Phaser.GameObjects.Container;
  private bird!: Phaser.GameObjects.Sprite;
  private age = 0;
  private swing = 0;

  constructor() {
    super('MoreFacts');
  }

  create(data: GameResult) {
    arrive(this);
    this.result = data;
    this.age = this.swing = 0;
    landscape(this);
    const others = shownMissions().filter(({ id, status }) => id !== data.mission && status === 'playable');
    const mission = Phaser.Utils.Array.GetRandom(others);
    const fact = Phaser.Utils.Array.GetRandom(mission.facts);
    const g = this.add.graphics();
    g.lineStyle(4, 0x68341b).lineBetween(-180, 0, 0, -44).lineBetween(180, 0, 0, -44);
    drawPanel(g, 0, 190, 720, 380, { cut: 20 });
    g.lineStyle(4, UI.dark);
    const parts: Phaser.GameObjects.GameObject[] = [
      g,
      label(this, 0, 34, translate('more-facts', 'title'), 'name', { color: UI.gold, size: 38, width: 680, height: 44 }),
      cardPicture(this, 0, 134, mission.id, 330),
      label(this, 0, 262, translate(mission.id, fact.textKey), 'text', { width: 650, height: 84, size: 29 }),
      label(this, 0, 334, scripture(fact.scripture), 'name', { color: UI.soft, width: 600 }),
    ];
    if (!mission.storyChecked) parts.push(label(this, 300, 356, t('draft'), 'small', { color: UI.gold }));
    this.card = this.add.container(480, -500, parts);
    this.bird = this.add.sprite(480, 0, 'core/bird').setScale(4);
    roundButton(this, 480, 506, 'a', 20);
    audio.loop('menu');
    audio.play('bird');
  }

  update(time: number, delta: number) {
    const seconds = Math.min(delta, 100) / 1000;
    this.age += seconds;
    this.swing += (input.now.x * 5 - this.swing) * Math.min(1, seconds * 5);
    const down = Math.min(1, this.age / 0.9);
    const y = 100 - (1 - down) ** 3 * 560 + Math.sin(time / 500) * 4 + input.now.y * 6;
    this.card.setPosition(480 + this.swing * 5, Math.round(y)).setAngle(this.swing * 0.6 + Math.sin(time / 700) * 0.4);
    this.bird.setPosition(this.card.x, y - 58).setFrame(Math.floor(time / 130) % (this.bird.texture.frameTotal - 1));
    if (this.swing) this.bird.setFlipX(this.swing < 0);
    if (leaving(this) || !input.now.aHit || this.age < 1) return;
    audio.play('confirm');
    goOn(this, this.result, 'more-facts');
  }
}

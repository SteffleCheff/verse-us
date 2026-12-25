import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { label, panel } from '../../core/ui.ts';
import { MissionView, PERSON, type Sprite } from '../../core/view.ts';
import { RUNNER_X, type EliaState, type Obstacle } from './logic.ts';
import settings from './settings.json';

const ROAD = 432;
const PICTURE = { puddle: 'puddle', rock: 'core/rock', branch: 'branch' };

export class MissionScene extends MissionView<EliaState> {
  private trees!: Phaser.GameObjects.TileSprite;
  private road!: Phaser.GameObjects.TileSprite;
  private runner!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  private chariot!: Sprite;
  private passing = 0;
  private obstacles = new Map<Obstacle, Sprite>();
  private rain: Phaser.GameObjects.Rectangle[] = [];
  private marker!: Sprite;
  private gone!: Phaser.GameObjects.Rectangle;
  private town!: Phaser.GameObjects.Container;

  build() {
    this.backdrop('sky');
    this.trees = this.scene.add.tileSprite(480, 316, 480, 90, this.key('trees')).setScale(2).setDepth(-900);
    this.road = this.scene.add.tileSprite(480, 470, 480, 70, this.key('road')).setScale(2).setDepth(-800);
    this.under = this.shadow(44).setPosition(RUNNER_X, ROAD);
    this.chariot = this.sprite('chariot').setDepth(ROAD - 1);
    this.runner = this.sprite('core/elijah').setDepth(ROAD);
    this.rain = Array.from({ length: 90 }, (_, i) => this.scene.add.rectangle((i * 113) % 1000, (i * 71) % 540, 2, 14, i % 3 ? 0x8fa6c8 : 0xd3e4f8, 0.75).setAngle(12).setDepth(900));
    this.buildProgress();
    this.town = this.scene.add.container(1300, ROAD - 6, [0, 150, 280].map((x) => this.sprite('core/house-lit', x, 0))).setDepth(ROAD - 5);
  }

  /** The way to Jezreel: a line with three stages, a small runner and houses at the end. */
  private buildProgress() {
    panel(this.scene, 545, 122, 670, 48, { cut: 10 }).setDepth(949);
    const g = this.scene.add.graphics().setDepth(950);
    g.fillStyle(0x26407a).fillRect(250, 116, 460, 12);
    this.gone = this.scene.add.rectangle(250, 122, 0, 12, 0xf6cf55).setOrigin(0, 0.5).setDepth(950);
    for (const stage of [1, 2]) g.fillStyle(0x9defff).fillRect(250 + (460 * stage) / 3 - 2, 112, 4, 20);
    label(this.scene, 794, 122, this.t('goal'), 'text', { width: 150 }).setDepth(950).setStroke('#0B1B4D', 5);
    this.marker = this.sprite('core/elijah').setCrop(0, 0, 24, 13).setDepth(951);
  }

  get hero() {
    return this.runner;
  }

  update(seconds: number) {
    const { state } = this;
    const running = !state.story;
    this.trees.tilePositionX = Math.floor(state.way * 0.16);
    this.road.tilePositionX = Math.floor(state.way * 0.5);

    const shake = state.stumbling > 0 ? Math.sin(this.clock * 40) * 3 : 0;
    this.runner.setPosition(RUNNER_X + shake, ROAD - Math.round(state.height));
    this.under.setScale(1 - Math.min(0.5, state.height / 260));
    this.runner.setAngle(state.stumbling > 0 ? 14 : 0);
    if (state.height > 0) this.runner.setFrame(PERSON.walk[0]);
    else if (state.ducking) this.runner.setFrame(PERSON.pick[1]);
    else this.animate(this.runner, running, 1, 9 + state.stage * 3);

    // Lost: the chariot drives past him.
    if (state.lost) this.passing += seconds * 420;
    this.chariot.setPosition(RUNNER_X - state.chariot - 30 + this.passing, ROAD + 6);
    if (running) this.chariot.setFrame(Math.floor(this.clock * 9) % 4);

    for (const [obstacle, sprite] of this.obstacles) {
      if (state.obstacles.includes(obstacle)) continue;
      sprite.destroy();
      this.obstacles.delete(obstacle);
    }
    for (const obstacle of state.obstacles) {
      if (!this.obstacles.has(obstacle)) this.obstacles.set(obstacle, this.sprite(PICTURE[obstacle.kind]));
      const sprite = this.obstacles.get(obstacle)!;
      const y = { puddle: ROAD + 12, rock: ROAD + 8, branch: ROAD - 40 }[obstacle.kind];
      sprite.setPosition(Math.round(obstacle.x), y).setDepth(obstacle.kind === 'puddle' ? ROAD - 3 : ROAD + 2);
    }

    // The rain gets heavier from stage to stage.
    const drops = 30 + state.stage * 30;
    this.rain.forEach((drop, i) => {
      drop.setVisible(i < drops);
      if (!running) return;
      drop.y += seconds * (640 + state.stage * 120);
      drop.x -= seconds * (state.speed * 0.5);
      if (drop.y > 540) drop.y -= 560;
      if (drop.x < -10) drop.x += 980;
    });
    const whole = settings.speeds.length;
    this.marker.setPosition(250 + 460 * (state.done ? 1 : Math.min(1, (state.stage + state.stageTime / settings.stageSeconds) / whole)), 174);
    this.gone.width = this.marker.x - 250;
    this.marker.setFrame(this.runner.frame.name);
    if (state.done) this.town.x += (640 - this.town.x) * Math.min(1, seconds * 2.5);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'stumble') this.scene.cameras.main.shake(140, 0.004);
    if (event.type !== 'stage') return;
    const words = label(this.scene, 480, 200, this.t(`stage.${this.state.stage}`), 'name', { width: 800 }).setStroke('#0B1B4D', 8).setDepth(960);
    this.scene.tweens.add({ targets: words, alpha: { from: 1, to: 0 }, delay: 1900, duration: 500, onComplete: () => words.destroy() });
  }
}

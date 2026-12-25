import Phaser from 'phaser';
import { audio } from '../audio.ts';
import { cardPicture } from '../card.ts';
import { addExtras, goOn, type GameResult } from '../extras.ts';
import { scripture, t, translate } from '../i18n.ts';
import { Patient, input } from '../input.ts';
import { missionById } from '../missions.ts';
import { UI } from '../palette.ts';
import { saved } from '../storage.ts';
import { arrive, drawPanel, label, landscape, leaving, roundButton } from '../ui.ts';

/** Stars and score, then the "Wusstest du?" fact. */
export class Result extends Phaser.Scene {
  private result!: GameResult;
  private showingFact = false;
  private patient = new Patient();
  private moveExtras?: (seconds: number) => void;
  private static nextFact: Record<string, number> = {};

  constructor() {
    super('Result');
  }

  create(data: GameResult & { factOnly?: boolean }) {
    arrive(this);
    this.result = data;
    this.showingFact = false;
    this.patient = new Patient();
    audio.loop('menu');
    audio.setMusicLevel(0.7);
    if (data.factOnly) return this.showFact();
    landscape(this);
    this.moveExtras = addExtras('result', this);
    const g = this.add.graphics();
    drawPanel(g, 480, 262, 620, 400, { cut: 20 });
    label(this, 480, 116, t('done'), 'huge', { color: UI.gold, width: 580 });
    for (let i = 0; i < 3; i++) {
      const x = 480 + (i - 1) * 150;
      this.add.image(x, 230, 'core/star-big', 1).setScale(4);
      if (i >= data.stars) continue;
      const star = this.add.image(x, 230, 'core/star-big', 0).setScale(0);
      this.tweens.add({ targets: star, scale: 4, angle: { from: -90, to: 0 }, delay: 350 + i * 420, duration: 420, ease: 'Back.out', onStart: () => audio.play('star') });
    }
    const points = label(this, 480, 342, `${t('points')}: 0`, 'name');
    // The points count up while the stars land.
    const until = 350 + data.stars * 420;
    this.tweens.addCounter({ from: 0, to: data.score, duration: until, onUpdate: (tween) => points.setText(`${t('points')}: ${Math.round(tween.getValue()!)}`) });
    this.time.addEvent({ delay: 70, repeat: Math.floor(until / 70) - 1, callback: () => audio.play('tick') });
    const tip = translate(data.mission, 'tip');
    const showTip = data.stars < 3 && tip !== 'tip';
    label(this, 480, showTip ? 378 : 392, t(data.forTwo ? 'together.swap' : `praise.${data.stars}`), 'text', { width: 560, color: UI.soft });
    if (showTip) label(this, 480, 422, `${t('tip')}: ${tip}`, 'text', { width: 540, height: 56 });
    roundButton(this, 480, 494, 'a', 22);
  }

  update(_time: number, delta: number) {
    this.moveExtras?.(delta / 1000);
    if (leaving(this) || !this.patient.ready(input.now.aHit, delta / 1000)) return;
    audio.play('confirm');
    if (this.showingFact) goOn(this, this.result);
    else this.showFact();
  }

  private showFact() {
    this.showingFact = true;
    this.patient = new Patient();
    this.moveExtras = undefined;
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.children.removeAll(true);
    landscape(this);
    const mission = missionById(this.result.mission);
    const turn = Result.nextFact[mission.id] ?? 0;
    Result.nextFact[mission.id] = turn + 1;
    const fact = mission.facts[turn % mission.facts.length];

    const g = this.add.graphics();
    drawPanel(g, 480, 256, 720, 440, { cut: 20 });
    label(this, 480, 66, t('didyouknow'), 'name', { color: UI.gold });
    cardPicture(this, 480, 190, mission.id, 402);
    g.lineStyle(4, UI.dark).strokeRect(278, 94, 404, 193);
    label(this, 480, 352, translate(mission.id, fact.textKey), 'text', { width: 650, height: 96 });
    label(this, 480, 432, scripture(fact.scripture), 'name', { color: UI.soft });
    if (!mission.storyChecked) label(this, 760, 458, t('draft'), 'text', { color: UI.gold });
    roundButton(this, 480, 506, 'a', 20);
    if (saved.voice ?? mission.difficulty === 'leicht') audio.say(mission.id, fact.textKey);
  }
}

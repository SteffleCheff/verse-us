import Phaser from 'phaser';
import { audio } from '../audio.ts';
import type { BaseState, DemoBot, GameEvent, Logic } from '../game.ts';
import { MISTAKES, Run, clamp, needsFriend } from '../game.ts';
import { addToGame } from '../extras.ts';
import { t, translate } from '../i18n.ts';
import { Edges, NO_INPUT, Patient, input, type Controls } from '../input.ts';
import { botOf, logicOf, missionById, viewOf, type MissionInfo } from '../missions.ts';
import { save, saved } from '../storage.ts';
import { UI } from '../palette.ts';
import { arrive, buttonBar, drawPanel, drawnStick, heart, go, label, leaving, panel, roundButton } from '../ui.ts';
import type { MissionView } from '../view.ts';
import { Pause } from '../pause.ts';
import { pin } from '../pin.ts';
import { children, forTwo, pair } from '../together.ts';

/** No step of the rules is longer than this. */
const LONGEST_STEP = 1 / 60;
const DEMO_SECONDS = 22;
const DEMO_SEED = 7;
const TOP = 10_000;
/** So long the name of the figure stays above it. */
const TAG_SECONDS = 5;
/** So long one sees what happened before the words about it come. */
const LOST_SECONDS = 1.2;
/** So long two children see who has the stick and who has the buttons. */
const ROLES_SECONDS = 4;

/** Runs a mission: first the self-playing demo, then the game with the real stick. */
export class Play extends Phaser.Scene {
  private mission!: MissionInfo;
  private logic!: Logic<BaseState>;
  private bot!: DemoBot<BaseState>;
  private ViewClass!: Awaited<ReturnType<typeof viewOf>>;
  private run?: Run<BaseState>;
  private view?: MissionView<BaseState>;
  /** What belongs to the core and stays when a mission starts again. */
  private lasting = new Set<Phaser.GameObjects.GameObject>();
  private edges = new Edges();
  private demo = true;
  /** One heart for each mistake that a hard game allows. */
  private hearts: Phaser.GameObjects.Image[] = [];
  private lost?: Patient;
  /** Seconds since the child last touched the stick or a button. */
  private quiet = 0;
  private closing = 0;
  private showStick: (controls: Controls) => void = () => {};
  private overlay?: Phaser.GameObjects.Container;
  private storyBox?: Phaser.GameObjects.Container;
  private storyKey = '';
  private hintBox?: Phaser.GameObjects.Container;
  private hintKey = '';
  private bar?: Phaser.GameObjects.Rectangle;
  private pause?: Pause;
  private roles?: Phaser.GameObjects.Container;
  private moveExtras?: (seconds: number) => void;
  /** "Du bist Noah", above the figure that the player moves. */
  private tag?: Phaser.GameObjects.Container;

  constructor() {
    super('Play');
  }

  /** Nobody plays now: this is the demo or the pause. */
  get waiting() {
    return this.demo || Boolean(this.pause);
  }

  async create(data: { mission: string; skipDemo?: boolean }) {
    arrive(this);
    this.mission = missionById(data.mission);
    this.run = this.view = this.overlay = this.storyBox = this.hintBox = this.pause = undefined;
    this.lasting.clear();
    this.logic = logicOf(this.mission.id);
    this.bot = botOf(this.mission.id);
    this.ViewClass = await viewOf(this.mission.id);
    audio.loop(this.mission.music);
    this.begin(!data.skipDemo);
    if (!this.mission.storyChecked || !this.languageChecked()) {
      const words = label(this, 0, 0, t('draft'), 'text', { color: UI.gold });
      const width = words.displayWidth + 24;
      const box = panel(this, 0, 0, width, 28, { cut: 6, alpha: 0.85, shadow: false });
      this.lasting.add(pin(this.add.container(956 - width / 2, 18, [box, words]).setDepth(TOP + 5)));
    }
  }

  private languageChecked() {
    return saved.language === 'de' || translate(this.mission.id, 'translationChecked') === 'true';
  }

  /** Starts the demo loop or the real game with a fresh state. */
  private begin(demo: boolean) {
    // Missions add pictures while they run, so everything goes that is not the core's.
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.children.list.filter((object) => !this.lasting.has(object)).forEach((object) => object.destroy());
    this.hintBox = this.storyBox = this.lost = undefined;
    this.hearts = [];
    this.storyKey = this.hintKey = '';
    this.demo = demo;
    if (!demo) save({ lastMission: this.mission.id });
    this.closing = this.quiet = 0;
    this.edges = new Edges();
    this.run = new Run(this.logic, this.mission.difficulty, demo ? DEMO_SEED : Math.floor(Math.random() * 1e9), demo);
    this.cameras.main.setScroll(0, 0);
    this.view = new this.ViewClass(this, this.mission.id, this.run.state);
    this.view.build();
    this.bar = this.tag = this.roles = undefined;
    this.moveExtras = demo || !this.view.hero ? undefined : addToGame(this, { mission: this.mission.id, hero: this.view.hero, run: this.run });
    if (!demo) {
      pin(this.add.rectangle(480, 536, 960, 8, UI.dark).setDepth(TOP - 2));
      if (this.mission.difficulty === 'schwer') this.hearts = Array.from({ length: MISTAKES }, (_, i) => heart(this, 28 + i * 34, 28).setDepth(TOP - 1));
      this.bar = pin(this.add.rectangle(0, 536, 0, 8, 0xffd95a).setOrigin(0, 0.5).setDepth(TOP - 1));
    }
    audio.setMusicLevel(demo ? 0.35 : 1);
    if (demo && !this.overlay) this.buildDemoOverlay();
    if (!demo) {
      this.overlay?.destroy();
      this.overlay = undefined;
      if (this.forTwo) this.roles = pin(this.buildControls().setDepth(TOP - 1));
    }
  }

  private get forTwo() {
    return pair.on && forTwo(this.mission);
  }

  /** The bar at the bottom: what the stick and both buttons do, and with two children who does it. */
  private buildControls() {
    const g = this.add.graphics();
    drawPanel(g, 480, 500, 940, 66, { cut: 12, alpha: 0.94 });
    const stick = drawnStick(this, 62, 502);
    const a = roundButton(this, 340, 499, 'a', 20);
    const b = roundButton(this, 600, 499, 'b', 20);
    const side = (x: number, key: string, width: number) =>
      label(this, x, 499, translate(this.mission.id, key), 'text', { align: 'left', width, height: 54 });
    const bar = this.add.container(0, 0, [g, stick, a, b, side(100, 'demo.stick', 200), side(368, 'demo.a', 200), side(628, 'demo.b', 170), ...(this.forTwo ? children(this) : [])]);
    return Object.assign(bar, { stick, a, b });
  }

  private buildDemoOverlay() {
    const text = (key: string) => translate(this.mission.id, key);
    const g = this.add.graphics();
    drawPanel(g, 480, 47, 720, 90, { cut: 10, alpha: 0.94 });
    const controls = this.buildControls();
    const { stick, a, b } = controls;
    this.overlay = this.add.container(0, 0, [
      controls,
      g,
      label(this, 480, 60, text('how'), 'text', { width: 690, height: 50 }),
      label(this, 480, 20, t('demo'), 'text', { color: UI.gold, width: 690 }),
    ]);
    if (forTwo(this.mission)) {
      const words = label(this, 14, 0, t(pair.on ? 'together.one' : 'together.two'), 'text', { width: 150 });
      this.overlay.add(this.add.container(856, 446, [panel(this, 0, 0, 188, 36, { cut: 8 }), this.add.triangle(-76, 0, 0, 0, 18, 0, 9, 12, UI.border), words]));
    }
    const start = this.add.container(872, 499, [
      roundButton(this, -40, 0, 'a', 14),
      label(this, 14, 0, t('go'), 'text', { color: UI.gold, width: 96 }),
    ]);
    this.overlay.add(start);
    this.lasting.add(pin(this.overlay.setDepth(TOP)));
    // A ring spreads from the button at every press, so that a child sees which one it was.
    const spread = (button: Phaser.GameObjects.Container) => {
      const ring = this.add.circle(button.x, button.y, 22).setStrokeStyle(5, 0xffffff);
      this.overlay!.add(ring);
      this.tweens.add({ targets: ring, scale: 1.7, alpha: { from: 1, to: 0 }, duration: 420, ease: 'Quad.out', onComplete: () => ring.destroy() });
      this.tweens.add({ targets: button, scale: { from: 1.3, to: 1 }, duration: 260 });
    };
    this.showStick = (controls) => {
      stick.show(controls);
      a.press(controls.a);
      b.press(controls.b);
      if (controls.aHit) spread(a);
      if (controls.bHit) spread(b);
      start.setAlpha(this.time.now % 1000 < 700 ? 1 : 0.5);
    };
  }

  update(_time: number, delta: number) {
    const { run, view } = this;
    if (!run || !view) return;
    const seconds = Math.min(delta / 1000, 0.1);
    if (leaving(this)) return void view.update(seconds);
    if (this.pause) return this.updatePause();
    if (this.demo && this.demoInput()) return;
    if (!this.demo && input.pauseHit) return this.openPause();

    const bot = import.meta.env.DEV ? new URLSearchParams(location.search).get('bot') : null;
    const speed = (this.demo ? 1 : Number(bot ?? 1)) * (saved.slow ? 0.75 : 1);
    // Every picture has at least one step, also on a screen with 120 pictures a second. Otherwise presses would get lost.
    const steps = Math.max(1, Math.ceil((seconds * speed) / LONGEST_STEP - 0.1));
    const step = (seconds * speed) / steps;
    const { x, y, a, b } = input.now;
    this.quiet = x || y || a || b ? 0 : this.quiet + seconds;
    const friend = !this.demo && !run.state.story && needsFriend(run.state, this.quiet);
    let real = input.now;
    for (let i = 0; i < steps; i++) {
      const controls = this.demo || bot || friend ? this.edges.next(this.bot(run.state, this.demo)) : real;
      if (this.demo) this.showStick(controls);
      run.step(controls, step, friend);
      run.state.events.forEach((event) => this.happen(event));
      if ((controls.aHit && run.state.hint?.button !== 'a') || (controls.bHit && run.state.hint?.button !== 'b')) this.jumpHint();
      // A press counts for one step only, also when the computer is slow.
      real = { ...real, aHit: false, bHit: false };
    }
    view.update(seconds);
    this.moveExtras?.(seconds);
    this.showTag();
    this.showStory();
    this.showHint(friend);
    this.bar?.setSize(960 * run.progress, 8);
    this.hearts.forEach((one, i) => one.setAlpha(i < MISTAKES - run.state.mistakes ? 1 : 0.25));

    if (this.demo && (run.state.time > DEMO_SECONDS || run.finished)) this.restartDemo();
    if (!this.demo && run.finished) run.state.lost ? this.showLost(seconds) : this.finish(seconds);
  }

  /** In the demo the buttons belong to the guide: A starts, B goes back, up speaks. */
  private demoInput() {
    if (input.now.aHit) {
      audio.play('confirm');
      audio.hush();
      this.begin(false);
      this.showGo();
      return true;
    }
    if (input.now.bHit) {
      audio.play('back');
      audio.hush();
      go(this, 'Stories');
      return true;
    }
    if (input.now.y === -1 && !this.spoken) audio.say(this.mission.id, 'how');
    this.spoken = input.now.y === -1;
    if (input.now.y === 1 && !this.pushed && forTwo(this.mission)) {
      pair.on = !pair.on;
      audio.play('collect');
      this.overlay!.destroy();
      this.lasting.delete(this.overlay!);
      this.buildDemoOverlay();
    }
    this.pushed = input.now.y === 1;
    return false;
  }
  private spoken = false;
  private pushed = true;

  private restartDemo() {
    this.begin(true);
    this.cameras.main.fadeIn(350, 0, 0, 0);
  }

  private showGo() {
    const words = label(this, 480, 240, t('go'), 'huge', { color: UI.gold }).setStroke('#0B1B4D', 14).setDepth(TOP);
    pin(words);
    this.tweens.add({ targets: words, scale: { from: 0.5, to: 1.15 }, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Quad.in', onComplete: () => words.destroy() });
  }

  private happen(event: GameEvent) {
    // The demo stays quiet, so that the guide can be heard.
    if (event.sound && !this.demo) audio.play(event.sound);
    if (event.type) this.view!.onEvent(event);
    const { x = 480, y = 270 } = event;
    if (event.effect) this.burst(event.effect, x, y);
    if (event.text) {
      const words = label(this, x, y - 20, event.text, 'name', { color: UI.gold }).setStroke('#0B1B4D', 6).setDepth(TOP - 1);
      this.tweens.add({ targets: words, y: y - 66, alpha: 0, duration: 900, ease: 'Quad.in', onComplete: () => words.destroy() });
    }
  }

  private burst(effect: NonNullable<GameEvent['effect']>, x: number, y: number) {
    const colors = { sparkle: [0xffffff, 0xfbbd28, 0xfae881], dust: [0xdcae7e, 0xb8896f, 0xf8ddae], splash: [0xabd0f9, 0x57b9f2, 0xffffff], heart: [0xe0412f, 0xff8f80, 0xffffff] }[effect];
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const reach = 22 + ((i * 7) % 5) * 7;
      const bit = this.add.rectangle(x, y, 6, 6, colors[i % 3]).setDepth(TOP - 2);
      this.tweens.add({
        targets: bit,
        x: x + Math.cos(angle) * reach,
        y: y + Math.sin(angle) * reach * (effect === 'dust' ? 0.4 : 1) - (effect === 'dust' ? 4 : 14),
        scale: 0.2,
        duration: 420 + (i % 3) * 90,
        ease: 'Quad.out',
        onComplete: () => bit.destroy(),
      });
    }
  }

  private showTag() {
    const hero = this.view!.hero;
    const name = translate(this.mission.id, 'hero');
    if (this.demo || !hero || this.run!.state.time > TAG_SECONDS) {
      this.tag?.destroy();
      this.tag = undefined;
      return;
    }
    if (!this.tag) {
      const words = label(this, 0, 0, t('hero', { name }), 'text', { color: UI.gold });
      const sign = this.add.container(0, -32, [panel(this, 0, 0, words.displayWidth + 28, 36, { cut: 8, alpha: 0.94, shadow: false }), words]).setSize(words.displayWidth + 28, 36);
      this.tag = this.add.container(0, 0, [this.add.triangle(0, -8, 0, 0, 20, 0, 10, 12, 0x9defff), sign]).setDepth(TOP - 1);
    }
    const { x, y } = hero.getWorldPoint();
    // The words stay on the screen, the arrow stays above the figure.
    const sign = this.tag.last as Phaser.GameObjects.Container;
    const half = sign.width / 2 + 8;
    const left = this.cameras.main.scrollX;
    sign.x = Math.round(Phaser.Math.Clamp(x, left + half, left + 960 - half) - x);
    this.tag.setPosition(Math.round(x), Math.round(y - hero.displayHeight) - Math.round(Math.sin(this.time.now / 160) + 1) * 2);
  }

  private showStory() {
    const key = this.run!.state.story?.key ?? '';
    if (key === this.storyKey) return;
    this.storyKey = key;
    this.storyBox?.destroy();
    this.storyBox = undefined;
    if (!key) return audio.hush();
    // Large letters and long texts need a larger box.
    const width = saved.bigText ? 920 : 800;
    const words = label(this, -26, 0, translate(this.mission.id, key), 'text', { width: width - 140, height: 114 });
    const height = Math.max(100, Math.ceil(words.displayHeight / 4) * 4 + 24);
    this.storyBox = this.add.container(480, Math.min(this.view!.storyY, 532 - height / 2), [
      panel(this, 0, 0, width, height, { cut: 14 }),
      words,
      roundButton(this, width / 2 - 42, height / 2 - 34, 'a', 17),
    ]).setDepth(TOP);
    pin(this.storyBox);
    if (saved.voice ?? this.mission.difficulty === 'leicht') audio.say(this.mission.id, key);
  }

  private showHint(friend: boolean) {
    const { hint, story } = this.run!.state;
    if (this.roles && this.run!.state.time > ROLES_SECONDS) {
      this.roles.destroy();
      this.roles = undefined;
    }
    const key = story || this.demo || this.roles || this.run!.finished ? '' : friend ? 'friend' : (hint?.key ?? '');
    if (key === this.hintKey) return;
    this.hintKey = key;
    this.hintBox?.destroy();
    this.hintBox = undefined;
    if (!key) return;
    const button = friend ? undefined : hint?.button;
    const words = label(this, button ? 18 : 0, -1, friend ? t('friend') : translate(this.mission.id, key), 'text', { width: 620, height: 36 });
    const width = words.displayWidth + (button ? 80 : 40);
    const parts: Phaser.GameObjects.GameObject[] = [panel(this, 0, 0, width, 42, { cut: 9, alpha: 0.92 }), words];
    if (button) parts.push(roundButton(this, -width / 2 + 26, -1, button, 13));
    this.hintBox = pin(this.add.container(480, 510, parts).setDepth(TOP));
  }

  /** A press that led to nothing: the help line jumps, so that the child looks at it. */
  private jumpHint() {
    if (!this.hintBox || this.run!.state.events.some(({ sound }) => sound !== 'no') || this.tweens.isTweening(this.hintBox)) return;
    this.tweens.add({ targets: this.hintBox, y: 494, scale: 1.12, duration: 110, yoyo: true, ease: 'Quad.out' });
  }

  private openPause() {
    this.pause = new Pause(this, TOP + 10);
    audio.play('back');
    audio.setMusicLevel(0.3);
  }

  private updatePause() {
    const choice = this.pause!.update(input.now);
    if (!choice) return;
    this.pause!.close();
    this.pause = undefined;
    this.edges = new Edges();
    input.now = NO_INPUT;
    audio.setMusicLevel(1);
    if (choice === 'restart') this.begin(false);
    if (choice === 'overview') go(this, 'Stories');
    if (choice === 'title') go(this, 'Title');
  }

  /** After three mistakes: what really happened, then once more or another story. */
  private showLost(seconds: number) {
    this.closing += seconds;
    if (this.closing < LOST_SECONDS) return;
    if (!this.lost) {
      const text = (key: string) => translate(this.mission.id, key);
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.45).fillRect(0, 0, 960, 540);
      drawPanel(g, 480, 236, 760, 280, { cut: 18 });
      const parts = [
        g,
        label(this, 480, 142, text('lost.title'), 'name', { color: UI.gold, width: 700, height: 50 }),
        label(this, 480, 226, text('lost'), 'text', { width: 690, height: 114 }),
        buttonBar(this, 300, 330, 'b', t('lost.other'), 320),
        buttonBar(this, 660, 330, 'a', t('lost.again'), 320),
      ];
      pin(this.add.container(0, 0, parts).setDepth(TOP + 4));
      this.lost = new Patient();
      audio.play('retry');
      audio.setMusicLevel(0.5);
      if (saved.voice) audio.say(this.mission.id, 'lost');
    }
    if (input.now.bHit) {
      audio.play('back');
      go(this, 'Stories');
    } else if (this.lost.ready(input.now.aHit, seconds)) {
      audio.play('confirm');
      this.begin(false);
    }
  }

  private finish(seconds: number) {
    this.closing += seconds;
    if (this.closing < 0.5) return;
    const { score, state } = this.run!;
    const { stars } = state;
    const result = { score, stars: clamp(this.mission.difficulty === 'leicht' ? Math.max(2, stars) : stars, 1, 3) };
    go(this, 'Result', { mission: this.mission.id, ...result, forTwo: this.forTwo });
  }
}


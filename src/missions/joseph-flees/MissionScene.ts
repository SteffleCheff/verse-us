import type Phaser from 'phaser';
import type { GameEvent } from '../../core/game.ts';
import { MissionView, type Sprite } from '../../core/view.ts';
import { GROUND, LANE, type FleeState, type Thing } from './logic.ts';

type Graphics = Phaser.GameObjects.Graphics;
/** Sideways from the middle, up from the ground, and how far in front of Joseph. */
type Point = [side: number, up: number, away: number];

const HORIZON = 220;
/** How quickly things become small with the distance. */
const DEPTH = 420;
const NEAR = -250;
const HALF = 215;
const WALL = 400;
const DARK = 0x160906;
const LIGHT = 0xfff0a0;
const FRAME = { run: [0, 1, 2, 3], jump: 4, duck: 5, stumble: 6, stand: 7 };

interface Look {
  wall: number;
  shade: number;
  bands: number[];
  floor: [number, number];
  /** Without a ceiling the sky can be seen. */
  ceiling?: number;
}
const HALL: Look = { wall: 0xf2ddb0, shade: 0xd9b97e, bands: [0xc43a2b, 0x255ba8, 0xf6cf55], floor: [0xc99b66, 0xb98852], ceiling: 0x68341b };
const STORES: Look = { wall: 0xc98f5c, shade: 0xa56b3d, bands: [0x7a4a2a], floor: [0x9c7a5a, 0x8a6847], ceiling: 0x33150a };
const COURT: Look = { wall: 0xf6c38d, shade: 0xd89c66, bands: [0x2b8f94, 0xc43a2b], floor: [0xe9c48c, 0xdbb277] };
const LOOKS = [HALL, HALL, HALL, STORES, STORES, STORES, COURT, COURT];

export class MissionScene extends MissionView<FleeState> {
  readonly storyY = 110;
  private far!: Graphics;
  private close!: Graphics;
  private joseph!: Sprite;
  private wife!: Sprite;
  private under!: Phaser.GameObjects.Ellipse;
  /** Moves the end of the corridor to the side while he turns round a corner. */
  private bend = 0;
  /** How far he has run since he came out of the door. */
  private outside = 0;

  build() {
    this.far = this.scene.add.graphics().setDepth(-900);
    this.close = this.scene.add.graphics().setDepth(GROUND + 20);
    this.under = this.shadow(44);
    this.wife = this.sprite('wife').setDepth(GROUND + 10);
    this.joseph = this.sprite('joseph').setDepth(GROUND);
  }

  get hero() {
    return this.joseph;
  }

  update(seconds: number) {
    const { state, far, close } = this;
    const running = !state.story;
    this.bend = state.turned * 800 * Math.max(0, 1 - state.sinceTurn / 0.5) ** 2;
    far.clear();
    close.clear();
    if (state.done) {
      this.outside = Math.min(700, this.outside + seconds * 420);
      this.drawOutside(far, this.outside);
    } else {
      this.drawCorridor(far);
      for (const thing of [...state.things].reverse()) this.drawThing(thing.away > 0 ? far : close, thing);
    }

    // Outside he comes to the middle of the way.
    const x = 480 + state.x * LANE * (1 - this.outside / 700);
    this.joseph.setPosition(Math.round(x), GROUND - Math.round(state.height));
    this.under.setPosition(x, GROUND - 2).setScale(1 - state.height / 200);
    const moves = state.done ? this.outside < 700 : running;
    if (!moves) this.joseph.setFrame(FRAME.stand);
    else if (state.stumbling > 0 && !state.done) this.joseph.setFrame(FRAME.stumble);
    else if (state.height > 0) this.joseph.setFrame(FRAME.jump);
    else if (state.ducking > 0) this.joseph.setFrame(FRAME.duck);
    else this.joseph.setFrame(FRAME.run[Math.floor(this.clock * 11) % 4]);

    // She stays where she is. He runs away from her.
    const [wifeX, wifeY] = this.at([-78, 0, -state.way]);
    this.wife.setVisible(state.way < 180 && state.corridor === 0 && !state.done).setPosition(wifeX, wifeY + 4).setFrame(Math.floor(this.clock * 2) % 2);
  }

  onEvent(event: GameEvent) {
    if (event.type === 'stumble') this.scene.cameras.main.shake(140, 0.004);
  }

  private at([side, up, away]: Point): [number, number] {
    const near = DEPTH / (DEPTH + Math.max(NEAR, away));
    return [480 + this.bend * (1 - near) + side * near, HORIZON + (GROUND - HORIZON - up) * near];
  }

  /** A flat piece with straight edges, with a dark outline if wanted. */
  private flat(g: Graphics, color: number, points: Point[], line = false, alpha = 1) {
    g.fillStyle(color, alpha).lineStyle(4, DARK).beginPath();
    points.forEach((point) => g.lineTo(...this.at(point)));
    g.closePath().fillPath();
    if (line) g.strokePath();
  }

  private floor(g: Graphics, [light, dark]: [number, number], half: number, end: number, way: number) {
    this.flat(g, light, [[-half, 0, NEAR], [half, 0, NEAR], [half, 0, end], [-half, 0, end]]);
    for (let from = -(way % 240) - 240; from < end; from += 240) {
      if (from + 120 > NEAR) this.flat(g, dark, [[-half, 0, from], [half, 0, from], [half, 0, Math.min(end, from + 120)], [-half, 0, Math.min(end, from + 120)]]);
    }
    // Small stones, so that one sees how fast he runs.
    for (let i = 0; i < 40; i++) {
      const away = ((((i * 397 - way) % 1600) + 1600) % 1600) + NEAR;
      const side = ((i * 83) % (half * 2 - 20)) - half;
      if (away < end - 20) this.flat(g, 0x8a5a35, [[side, 0, away], [side + 12, 0, away], [side + 12, 0, away + 14], [side, 0, away + 14]], false, 0.6);
    }
  }

  private sky(g: Graphics) {
    [0x57b9f2, 0x7ccaf5, 0xabd0f9].forEach((color, i) => g.fillStyle(color).fillRect(0, i * 80, 960, 380));
  }

  private drawCorridor(g: Graphics) {
    const { state } = this;
    const look = LOOKS[state.corridor];
    const last = state.things.at(-1)!;
    const end = Math.max(10, last.away);
    if (look.ceiling === undefined) this.sky(g);
    else g.fillStyle(look.ceiling).fillRect(0, 0, 960, 540);
    const high = look.ceiling === undefined ? 300 : WALL;

    // The wall at the end, and the beams of the ceiling.
    this.flat(g, look.shade, [[-HALF, 0, end], [HALF, 0, end], [HALF, high, end], [-HALF, high, end]]);
    for (let beam = 300 - (state.way % 300); look.ceiling !== undefined && beam < end; beam += 300) {
      this.flat(g, 0x975129, [[-HALF, WALL, beam], [HALF, WALL, beam], [HALF, WALL, beam + 60], [-HALF, WALL, beam + 60]]);
    }
    this.floor(g, look.floor, HALF, end, state.way);
    for (const side of [-HALF, HALF]) {
      this.flat(g, look.wall, [[side, 0, NEAR], [side, 0, end], [side, high, end], [side, high, NEAR]]);
      look.bands.forEach((band, i) => this.flat(g, band, [[side, 230 - i * 22, NEAR], [side, 230 - i * 22, end], [side, 244 - i * 22, end], [side, 244 - i * 22, NEAR]]));
      this.flat(g, look.shade, [[side, 0, NEAR], [side, 0, end], [side, 26, end], [side, 26, NEAR]]);
      // Half columns that stand in the wall.
      for (let column = -(state.way % 400); column < end - 260; column += 400) {
        if (column + 50 > NEAR) this.flat(g, look.shade, [[side, 0, column], [side, 0, column + 50], [side, high, column + 50], [side, high, column]]);
      }
    }
    if (last.kind === 'door') this.drawDoor(g, end);
    else this.drawOpening(g, end, last.side);
  }

  /** The way goes on round the corner. Sunlight falls in from there. */
  private drawOpening(g: Graphics, end: number, side: number) {
    const wall = side * HALF;
    const from = Math.max(NEAR, end - 240);
    this.flat(g, 0xfff8d8, [[wall, 0, from], [wall, 0, end], [wall, 250, end], [wall, 250, from]], true);
    this.flat(g, LIGHT, [[wall, 0, from], [wall, 0, end], [-wall * 0.6, 0, end], [-wall * 0.2, 0, from]], false, 0.55);
    // An arrow on the wall points to it.
    const nod = Math.sin(this.clock * 8) * 8;
    const tip = (x: number): number => side * (x + nod);
    this.flat(g, 0xffd95a, [[tip(-70), 135, end], [tip(5), 135, end], [tip(5), 165, end], [tip(75), 115, end], [tip(5), 65, end], [tip(5), 95, end], [tip(-70), 95, end]], true);
  }

  private drawDoor(g: Graphics, end: number) {
    const half = 120;
    this.flat(g, 0xabd0f9, [[-half, 0, end], [half, 0, end], [half, 260, end], [-half, 260, end]], true);
    this.flat(g, 0x6db33f, [[-half, 0, end], [half, 0, end], [half, 60, end], [-half, 60, end]]);
    this.flat(g, 0xf6c38d, [[-half * 0.7, 0, end], [half * 0.7, 0, end], [half * 0.2, 60, end], [-half * 0.2, 60, end]]);
    this.flat(g, LIGHT, [[-half, 0, end], [half, 0, end], [HALF, 0, Math.max(NEAR, end - 260)], [-HALF, 0, Math.max(NEAR, end - 260)]], false, 0.5);
  }

  private drawOutside(g: Graphics, way: number) {
    this.sky(g);
    g.fillStyle(0xfff0a0).fillRect(20, 24, 56, 56);
    this.flat(g, 0xe0a878, [[-4400, 0, 8000], [-4400, 700, 8000], [-2600, 1500, 8000], [-900, 500, 8000], [900, 1300, 8000], [2900, 400, 8000], [4700, 1100, 8000], [4700, 0, 8000]].map(([x, y, z]) => [x * 2, y, z]));
    g.fillStyle(0x6db33f).fillRect(0, HORIZON, 960, 320);
    this.floor(g, [0xf6c38d, 0xecb47c], 130, 9000, way);
    // Palms on both sides of the way.
    for (let i = 7; i >= 0; i--) {
      const away = 250 + i * 330 - way;
      if (away < NEAR + 20) continue;
      for (const side of [-1, 1]) {
        const x = side * (300 + (i % 3) * 60);
        this.flat(g, 0x975129, [[x - 12, 0, away], [x + 12, 0, away], [x + 7, 210, away], [x - 7, 210, away]], true);
        for (const [far, low] of [[-105, 150], [105, 150], [-95, 235], [95, 235], [-35, 285], [40, 285]]) {
          this.flat(g, low < 200 ? 0x3b8a2e : 0x4c9a38, [[x - 6, 205, away], [x + far * 0.5, low + (low < 200 ? 75 : 25), away], [x + far, low, away], [x + far * 0.45, low + (low < 200 ? 40 : -8), away]], true);
        }
      }
    }
  }

  private drawThing(g: Graphics, { kind, away, lanes, passed }: Thing) {
    if (away < NEAR + 30) return;
    if (kind === 'light' && !passed) {
      const x = lanes[0] * LANE;
      this.flat(g, LIGHT, [[x - 42, 0, away - 28], [x + 34, 0, away - 28], [x + 42, 0, away + 28], [x - 34, 0, away + 28]], false, 0.85);
    }
    if (kind === 'jars') for (const lane of lanes) this.drawJar(g, lane * LANE, away, lane === 0 ? 0xc43a2b : 0xbb6d35);
    if (kind === 'bench') {
      const [low, high] = [12, 34];
      for (const x of [-HALF + 20, -70, 70, HALF - 40]) this.flat(g, 0x68341b, [[x, 0, away], [x + 20, 0, away], [x + 20, low, away], [x, low, away]], true);
      this.flat(g, 0xdcae7e, [[-HALF, high, away], [HALF, high, away], [HALF, high, away + 60], [-HALF, high, away + 60]], true);
      this.flat(g, 0x975129, [[-HALF, low, away], [HALF, low, away], [HALF, high, away], [-HALF, high, away]], true);
    }
    if (kind === 'cloth') {
      const wind = Math.sin(this.clock * 3) * 4;
      const stripes = 8;
      const wide = (HALF * 2) / stripes;
      for (let i = 0; i < stripes; i++) {
        const x = -HALF + i * wide;
        this.flat(g, i % 2 ? 0xe9e6dc : 0x255ba8, [[x, 170, away], [x + wide, 170, away], [x + wide, 52 + wind, away], [x, 52 + wind, away]]);
      }
      this.flat(g, 0xf6cf55, [[-HALF, 60 + wind, away], [HALF, 60 + wind, away], [HALF, 52 + wind, away], [-HALF, 52 + wind, away]]);
      this.flat(g, 0x68341b, [[-HALF, 178, away], [HALF, 178, away], [HALF, 168, away], [-HALF, 168, away]], true);
    }
  }

  private drawJar(g: Graphics, x: number, away: number, color: number) {
    const outline: [number, number][] = [[-16, 0], [16, 0], [40, 40], [40, 64], [18, 88], [18, 98], [26, 106], [-26, 106], [-18, 98], [-18, 88], [-40, 64], [-40, 40]];
    this.flat(g, color, outline.map(([side, up]): Point => [x + side, up, away]), true);
    this.flat(g, 0xf6cf55, [[x - 39, 62, away], [x + 39, 62, away], [x + 39, 50, away], [x - 39, 50, away]]);
    this.flat(g, 0xfbf9f2, [[x - 28, 46, away], [x - 20, 46, away], [x - 14, 20, away], [x - 20, 20, away]], false, 0.4);
  }
}

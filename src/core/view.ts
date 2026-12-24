import Phaser from 'phaser';
import type { BaseState, GameEvent } from './game.ts';
import { translate } from './i18n.ts';
import { HEIGHT, WIDTH } from './palette.ts';

export type Sprite = Phaser.GameObjects.Sprite;

/** Frames of every sheet of people that tools/paint makes. */
export const PERSON = { stand: [0, 1], walk: [2, 3, 4, 5], pick: [6, 7, 8] };
const PIXEL = 2;

/**
 * Draws a mission. The rules live in logic.ts; the view only shows the state.
 * One picture point is 2 x 2 screen points everywhere in the games.
 */
export abstract class MissionView<State extends BaseState> {
  constructor(
    protected scene: Phaser.Scene,
    readonly id: string,
    protected state: State,
  ) {}

  /** Creates all pictures. The core calls it once. */
  abstract build(): void;
  /** Called every frame. Must also work while a story text is shown. */
  abstract update(seconds: number): void;
  /** Called for every event that the rules emitted with a type. */
  onEvent(_event: GameEvent): void {}

  /** The figure that the player moves. At the start its name (text "hero") stands above it. */
  get hero(): Sprite | undefined {
    return undefined;
  }

  /** Own pictures by name ("field"), pictures of the core as "core/tree". */
  protected key(name: string) {
    return name.includes('/') ? name : `${this.id}/${name}`;
  }

  protected backdrop(name: string) {
    return this.scene.add.image(WIDTH / 2, HEIGHT / 2, this.key(name)).setDisplaySize(WIDTH, HEIGHT).setDepth(-1000);
  }

  protected sprite(name: string, x = 0, y = 0, frame = 0): Sprite {
    return this.scene.add.sprite(x, y, this.key(name), frame).setScale(PIXEL).setOrigin(0.5, 1);
  }

  /** Puts a sprite somewhere; things further down are drawn in front. */
  protected place(sprite: Sprite, x: number, y: number, depth = y) {
    return sprite.setPosition(Math.round(x), Math.round(y)).setDepth(depth);
  }

  /** Walking or standing frame of a person. */
  protected animate(sprite: Sprite, moving: boolean, facing: number, speed = 8) {
    const frames = moving ? PERSON.walk : PERSON.stand;
    const rate = moving ? speed : 1.6;
    sprite.setFrame(frames[Math.floor(this.clock * rate) % frames.length]);
    if (facing) sprite.setFlipX(facing < 0);
    return sprite;
  }

  protected shadow(width = 34) {
    return this.scene.add.ellipse(0, 0, width, 10, 0x1c121c, 0.28).setDepth(-500);
  }

  /** Height of the story box. A game with its best moment at the bottom puts the box at the top. */
  readonly storyY: number = 482;
  /** A time that also runs while the rules wait, for idle movement. */
  protected get clock() {
    return this.scene.time.now / 1000;
  }

  /** Blinks softly, for glowing hints. */
  protected get glow() {
    return 0.55 + 0.45 * Math.sin(this.clock * 5);
  }

  t(key: string, values?: Record<string, string | number>) {
    return translate(this.id, key, values);
  }
}

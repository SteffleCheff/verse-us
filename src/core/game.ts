import type { Controls, Stick } from './input.ts';

/** Something that just happened. The core plays the sound and shows the small effect. */
export interface GameEvent {
  sound?: string;
  x?: number;
  y?: number;
  effect?: 'sparkle' | 'dust' | 'splash' | 'heart';
  text?: string;
  /** For the mission's own view. */
  type?: string;
}

/** The part of the state that every mission has. The core reads it. */
export interface BaseState {
  time: number;
  /** Seconds since the last progress. Set it to 0 whenever the child achieves something. */
  idle: number;
  /** True after a while without progress: time to show a glowing hint. */
  help: boolean;
  score: number;
  stars: 1 | 2 | 3;
  done: boolean;
  /** Mistakes in a hard game. After three of them it is lost, and "lost" in the texts says what really happened. */
  mistakes: number;
  lost: boolean;
  /** A text box that stops the game until A is pressed or the time is over. */
  story: { key: string; left: number } | null;
  /** A small line of help at the top of the screen. */
  hint: { key: string; button?: 'a' | 'b' } | null;
  events: GameEvent[];
  random: () => number;
}

/** The rules of a mission, without Phaser, so that they can be tested. */
export interface Logic<State extends BaseState> {
  create(base: BaseState, demo: boolean): State;
  step(state: State, input: Controls, seconds: number): void;
  /** How much of the game is done, from 0 to 1, for the bar at the bottom of the screen. */
  progress(state: State): number;
}

/** Plays the mission by looking at its state: for the demo screen and for the tests. */
export type DemoBot<State> = (state: State, demo: boolean) => Stick;

export type Difficulty = 'leicht' | 'mittel' | 'schwer';

const HELP_AFTER: Record<Difficulty, number> = { leicht: 5, mittel: 15, schwer: 25 };
const STORY_MIN = 0.4;

/**
 * Nobody gets stuck: a friend plays on when there is no progress for a long time or the game takes long.
 * But the child keeps the controls: the friend only helps while nobody touches them, or very late, so that every game ends.
 */
const FRIEND = { idle: 40, time: 150, quiet: 3, always: 240 };
export const needsFriend = (state: BaseState, quiet: number) =>
  state.time > FRIEND.always || (quiet > FRIEND.quiet && (state.idle > FRIEND.idle || state.time > FRIEND.time));

export function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shows a story text. The game waits meanwhile. */
export function tell(state: BaseState, key: string, seconds = 12) {
  state.story = { key, left: seconds };
}

/** Three mistakes end a hard game. */
export const MISTAKES = 3;
export function mistake(state: BaseState) {
  state.mistakes++;
  state.lost = state.mistakes >= MISTAKES;
}

export function emit(state: BaseState, event: GameEvent) {
  state.events.push(event);
}

/** Runs a mission: story texts, hints and time are the same everywhere. */
export class Run<State extends BaseState> {
  readonly state: State;
  private storyAge = 0;
  /** A was pressed while the text was still too new. */
  private wantsOn = false;
  private furthest = 0;
  /** Points that the helping friend made: they do not count. */
  private friendly = 0;

  constructor(
    private logic: Logic<State>,
    private difficulty: Difficulty,
    seed: number,
    readonly demo = false,
  ) {
    this.state = logic.create(
      { time: 0, idle: 0, help: false, score: 0, stars: 1, done: false, mistakes: 0, lost: false, story: null, hint: null, events: [], random: seededRandom(seed) },
      demo,
    );
    if (demo) this.state.story = null;
  }

  get finished() {
    return (this.state.done || this.state.lost) && !this.state.story;
  }

  /** The bar never goes back. */
  get progress() {
    this.furthest = Math.max(this.furthest, Math.min(1, this.state.done ? 1 : this.logic.progress(this.state)));
    return this.furthest;
  }

  get score() {
    return Math.max(0, Math.round(this.state.score - this.friendly));
  }

  step(input: Controls, seconds: number, friend = false) {
    const { state } = this;
    const before = state.score;
    state.events = [];
    if (state.story) {
      this.storyAge += seconds;
      state.story.left -= seconds;
      this.wantsOn ||= input.aHit;
      if (this.demo || state.story.left <= 0 || (this.wantsOn && this.storyAge > STORY_MIN)) {
        state.story = null;
        this.storyAge = 0;
        this.wantsOn = false;
      }
      return;
    }
    if (state.done || state.lost) return;
    state.time += seconds;
    state.idle += seconds;
    state.help = state.idle > HELP_AFTER[this.difficulty];
    this.logic.step(state, input, seconds);
    if (friend) this.friendly += state.score - before;
  }
}

/** Fewer points the longer somebody has to wait: all of them at once, none after "within" seconds. */
export const waitPoints = (points: number, waited: number, within: number) => Math.round(points * Math.max(0, 1 - waited / within));

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
export const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Moves a point with the stick, at the same speed in all eight directions. */
export function walk(who: { x: number; y: number }, stick: { x: number; y: number }, step: number) {
  const length = Math.hypot(stick.x, stick.y) || 1;
  who.x += (stick.x / length) * step;
  who.y += (stick.y / length) * step;
}

/** Stick direction from one point to another, for the bots. */
export function toward(from: { x: number; y: number }, to: { x: number; y: number }, near = 6): Pick<Stick, 'x' | 'y'> {
  const axis = (d: number) => (Math.abs(d) <= near ? 0 : d > 0 ? 1 : -1);
  return { x: axis(to.x - from.x), y: axis(to.y - from.y) };
}

/** For the bots: presses and releases a button again and again while something is true. */
export const tap = (state: BaseState, wanted: boolean) => wanted && Math.floor(state.time * 8) % 2 === 0;

/** The nearest of several things, or undefined. */
export function nearest<T extends { x: number; y: number }>(from: { x: number; y: number }, things: T[]): T | undefined {
  return things.reduce<T | undefined>((best, thing) => (!best || distance(from, thing) < distance(from, best) ? thing : best), undefined);
}

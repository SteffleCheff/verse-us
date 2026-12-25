import type Phaser from 'phaser';
import switches from '../extras/config.json';
import { allMissions } from './missions.ts';
import { saved } from './storage.ts';
import { go } from './ui.ts';
import type { BaseState, Difficulty } from './game.ts';
import type { Sprite } from './view.ts';

export interface GameResult {
  mission: string;
  score: number;
  stars: number;
  /** Two children played this at the same time. */
  forTwo?: boolean;
}

/** A game that is being played, for extras that only look on. */
export interface RunningGame {
  mission: string;
  hero: Sprite;
  run: { readonly progress: number; readonly state: Readonly<BaseState> };
}

/** What a folder in src/extras can add to the game. Everything is optional. */
export interface Extra {
  scenes?: (new () => Phaser.Scene)[];
  /** Called when the title, a menu or the stars are built. The answer is called every frame. */
  title?: (scene: Phaser.Scene) => (seconds: number) => void;
  groups?: (scene: Phaser.Scene) => (seconds: number) => void;
  /** scene.data "edge" is "up" or "down" when the stick leads to no other card. */
  stories?: (scene: Phaser.Scene) => (seconds: number) => void;
  /** The GameResult is in scene.scene.settings.data. */
  result?: (scene: Phaser.Scene) => (seconds: number) => void;
  /** Adds pictures to a real game, not to the demo. The rules and points stay as they are. */
  game?: (scene: Phaser.Scene, game: RunningGame) => (seconds: number) => void;
  /** The screen to show after a game and its fact, or null for none. It ends with goOn(). */
  afterGame?: (result: GameResult) => string | null;
}

const config: Record<string, boolean> = switches;
/** Switches in src/extras/config.json. What is not listed there is on. */
export const isOn = (name: string) => config[name] !== false;

const found = import.meta.glob<Extra>('../extras/*/index.ts', { eager: true, import: 'extra' });
const place = (name: string) => Object.keys(config).indexOf(name);
/** All extras that are switched on, in the order of config.json. */
const active = Object.entries(found)
  .map(([path, extra]) => ({ name: path.split('/')[2], extra }))
  .filter(({ name }) => isOn(name))
  .sort((a, b) => place(a.name) - place(b.name));

export const extraScenes = active.flatMap(({ extra }) => extra.scenes ?? []);

/** Lets all extras build their part of a screen, and returns one function that moves them. */
export function addExtras(screen: 'title' | 'groups' | 'stories' | 'result', scene: Phaser.Scene) {
  const parts = active.map(({ extra }) => extra[screen]?.(scene));
  return (seconds: number) => parts.forEach((move) => move?.(seconds));
}

export function addToGame(scene: Phaser.Scene, game: RunningGame) {
  const parts = active.map(({ extra }) => extra.game?.(scene, game));
  return (seconds: number) => parts.forEach((move) => move?.(seconds));
}

/** Shows the next extra after a game, or the stories when there is no more. */
export function goOn(scene: Phaser.Scene, result: GameResult, after = '') {
  const rest = active.slice(active.findIndex(({ name }) => name === after) + 1);
  for (const { extra } of rest) {
    const next = extra.afterGame?.(result);
    if (next) return go(scene, next, result);
  }
  go(scene, 'Stories');
}

/** The games of the menu: switched off for everybody in config.json, or on this computer in the helper menu. */
export function shownMissions() {
  const possible = allMissions.filter(({ id, status }) => isOn(id) && status === 'playable');
  const shown = possible.filter((mission) => !saved.hidden.includes(mission.id));
  return shown.length ? shown : possible;
}

export const missionsOf = (group: Difficulty) => shownMissions().filter(({ difficulty }) => difficulty === group);
/** Easy, medium and hard, without a group that has no game. */
export const groups = () => (['leicht', 'mittel', 'schwer'] as const).filter((group) => missionsOf(group).length);

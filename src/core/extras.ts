import type Phaser from 'phaser';
import switches from '../extras/config.json';
import { allMissions } from './missions.ts';
import { saved } from './storage.ts';
import { go } from './ui.ts';

export interface GameResult {
  mission: string;
  score: number;
  stars: number;
  /** The points of each child, when two children played this together. */
  together?: number[];
}

/** What a folder in src/extras can add to the game. Everything is optional. */
export interface Extra {
  scenes?: (new () => Phaser.Scene)[];
  /** Called when the title, the carousel or the stars are built. The answer is called every frame. */
  title?: (scene: Phaser.Scene) => (seconds: number) => void;
  carousel?: (scene: Phaser.Scene) => (seconds: number) => void;
  /** The GameResult is in scene.scene.settings.data. */
  result?: (scene: Phaser.Scene) => (seconds: number) => void;
  /** A screen that comes before a game. It starts the game itself. */
  beforeGame?: () => string | null;
  /** A screen that comes in place of the stars. */
  beforeResult?: (result: GameResult) => string | null;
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
export function addExtras(screen: 'title' | 'carousel' | 'result', scene: Phaser.Scene) {
  const parts = active.map(({ extra }) => extra[screen]?.(scene));
  return (seconds: number) => parts.forEach((move) => move?.(seconds));
}

export function startGame(scene: Phaser.Scene, mission: string) {
  const first = active.map(({ extra }) => extra.beforeGame?.()).find(Boolean);
  go(scene, first ?? 'Play', { mission });
}

export function showResult(scene: Phaser.Scene, result: GameResult) {
  const first = active.map(({ extra }) => extra.beforeResult?.(result)).find(Boolean);
  go(scene, first ?? 'Result', result);
}

/** Shows the next extra after a game, or the carousel when there is no more. */
export function goOn(scene: Phaser.Scene, result: GameResult, after = '') {
  const rest = active.slice(active.findIndex(({ name }) => name === after) + 1);
  for (const { extra } of rest) {
    const next = extra.afterGame?.(result);
    if (next) return go(scene, next, result);
  }
  go(scene, 'Carousel');
}

/** The games of the carousel: ideas can be switched off in config.json, all others in the helper menu. */
export function shownMissions() {
  const possible = allMissions.filter((mission) => isOn(mission.id));
  const shown = possible.filter((mission) => !saved.hidden.includes(mission.id));
  return shown.length ? shown : possible;
}

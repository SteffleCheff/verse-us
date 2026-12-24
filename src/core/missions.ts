import type { BaseState, DemoBot, Difficulty, Logic } from './game.ts';
import type { MissionView } from './view.ts';

export interface MissionInfo {
  id: string;
  number: number;
  difficulty: Difficulty;
  status: 'planned' | 'playable';
  /** One child can have the stick and another one the buttons, and both always have something to do. */
  forTwo?: boolean;
  /** "plan" or "idea": ideas can be switched off in src/extras/config.json. */
  origin: 'plan' | 'idea';
  scripture: string;
  storyChecked: boolean;
  artStatus: 'missing' | 'drawn' | 'final';
  artChecked: boolean;
  music: string;
  facts: { textKey: string; scripture: string }[];
  inventedForGameplay: string[];
}

export interface MissionCode {
  logic: Logic<BaseState>;
  bot: DemoBot<BaseState>;
  View: new (...args: ConstructorParameters<typeof MissionView>) => MissionView<BaseState>;
}

// The template is a mission folder too, but it is never shown.
const infos = import.meta.glob<MissionInfo>(['../missions/*/mission.json', '!../missions/_template/**'], {
  eager: true,
  import: 'default',
});
const logics = import.meta.glob<Logic<BaseState>>('../missions/*/logic.ts', { eager: true, import: 'logic' });
const bots = import.meta.glob<DemoBot<BaseState>>('../missions/*/demo.ts', { eager: true, import: 'bot' });
const views = import.meta.glob<MissionCode['View']>('../missions/*/MissionScene.ts', { import: 'MissionScene' });

/** Every mission folder, in the order of the numbers. */
export const allMissions = Object.values(infos).sort((a, b) => a.number - b.number);

export const missionById = (id: string) => allMissions.find((mission) => mission.id === id)!;
export const logicOf = (id: string) => logics[`../missions/${id}/logic.ts`];
export const botOf = (id: string) => bots[`../missions/${id}/demo.ts`];
export const viewOf = (id: string) => views[`../missions/${id}/MissionScene.ts`]();

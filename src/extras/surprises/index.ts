import type { Extra } from '../../core/extras.ts';
import { title } from './title.ts';
import { stories } from './stories.ts';
import { game } from './game.ts';

/** Small things to discover. They never change points, rules or the length of a game. */
export const extra: Extra = { title, stories, game };

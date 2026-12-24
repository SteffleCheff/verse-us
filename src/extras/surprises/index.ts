import type { Extra } from '../../core/extras.ts';
import { title } from './title.ts';
import { carousel } from './carousel.ts';
import { game } from './game.ts';

/** Small things to discover. They never change points, rules or the length of a game. */
export const extra: Extra = { title, carousel, game };

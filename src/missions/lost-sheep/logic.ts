import { clamp, distance, emit, nearest, tell, waitPoints, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export interface Place {
  x: number;
  y: number;
  kind: 'bush' | 'rock';
  opened: boolean;
}

export interface SheepState extends BaseState {
  shepherd: { x: number; y: number; facing: number; moving: boolean };
  places: Place[];
  /** The place where the sheep waits. */
  hiding: Place;
  carrying: boolean;
  nextCall: number;
  surprises: number;
}

export const HOME = { x: 230, y: 330 };
const FIELD = { left: 60, right: settings.worldWidth - 60, top: 262, bottom: 450 };

export const logic: Logic<SheepState> = {
  progress: (state) => state.carrying ? 0.5 + 0.5 * (1 - (state.shepherd.x - HOME.x) / state.hiding.x) : 0.5 * (state.shepherd.x / state.hiding.x),

  create(base, demo) {
    const spots = [560, 800, 1050, 1300, 1540, 1790, 2060, 2330, 2600, 2880, 3150, 3420];
    const places = spots.map((x, i): Place => ({ x: x + base.random() * 60, y: i % 2 ? 420 : 300, kind: i % 3 === 1 ? 'rock' : 'bush', opened: false }));
    const state: SheepState = {
      ...base,
      shepherd: { x: 360, y: 370, facing: 1, moving: false },
      places,
      hiding: places[7 + Math.floor(base.random() * 5)],
      carrying: false,
      nextCall: 2,
      surprises: 0,
    };
    if (!demo) tell(state, 'intro', 10);
    return state;
  },

  step(state, input, seconds) {
    const { shepherd, hiding } = state;
    const before = shepherd.x;
    shepherd.moving = input.x !== 0 || input.y !== 0;
    if (input.x) shepherd.facing = input.x;
    walk(shepherd, input, settings.speed * seconds);
    shepherd.x = clamp(shepherd.x, FIELD.left, FIELD.right);
    shepherd.y = clamp(shepherd.y, FIELD.top, FIELD.bottom);

    if (state.carrying) return goHome(state);
    // Coming closer is progress, too.
    if (Math.abs(hiding.x - shepherd.x) < Math.abs(hiding.x - before) - 1) state.idle = 0;

    state.nextCall -= seconds;
    if (state.nextCall <= 0) {
      state.nextCall = settings.calls;
      emit(state, { sound: 'sheep', type: 'call' });
    }
    if (input.bHit) {
      state.nextCall = 0.7;
      emit(state, { sound: 'whoosh', type: 'shout', x: shepherd.x, y: shepherd.y - 70 });
    }

    const place = nearest(shepherd, state.places.filter((one) => !one.opened));
    const near = place && distance(shepherd, place) < settings.reach;
    state.hint = near ? { key: 'hint.look', button: 'a' } : { key: 'hint.call', button: 'b' };
    if (input.aHit && near) look(state, place);
  },
};

function look(state: SheepState, place: Place) {
  place.opened = true;
  state.idle = 0;
  emit(state, { sound: 'rustle', type: 'rustle', x: place.x, y: place.y });
  if (place === state.hiding) {
    state.carrying = true;
    state.score += settings.found;
    state.hint = { key: 'hint.home' };
    emit(state, { sound: 'success', x: place.x, y: place.y - 40, effect: 'heart', text: `+${settings.found}`, type: 'found' });
    tell(state, 'story.found', 8);
    return;
  }
  state.surprises++;
  state.score += settings.surprise;
  emit(state, { sound: 'collect', x: place.x, y: place.y - 50, effect: 'sparkle', text: `+${settings.surprise}` });
}

function goHome(state: SheepState) {
  state.hint = { key: 'hint.home' };
  if (state.shepherd.x > HOME.x + 120) return;
  state.stars = state.score >= settings.threeStarsFrom ? 3 : 2;
  // The sheep should not be alone for long.
  state.score += waitPoints(settings.timePoints, state.time, settings.seconds);
  state.done = true;
  emit(state, { sound: 'success', type: 'home', x: state.shepherd.x, y: state.shepherd.y - 60, effect: 'heart' });
  tell(state, 'ending', 11);
}

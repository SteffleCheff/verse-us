import { clamp, emit, mistake, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export interface Man {
  x: number;
  y: number;
  /** Where he drinks. */
  spot: number;
  laps: boolean;
  phase: 'coming' | 'drinking' | 'leaving';
  /** Seconds in this phase. */
  time: number;
  /** Bends down like everyone else for this long, then it becomes clear how he drinks. */
  hesitation: number;
}

export interface GideonState extends BaseState {
  gideon: { x: number; y: number; facing: number; moving: boolean };
  man: Man;
  /** How many men have been looked at, and how many answers were right. */
  number: number;
  right: number;
  staying: number;
  leaving: number;
  pattern: boolean[];
}

export const BANK = 378;
const SPOTS = [340, 480, 620];

export const logic: Logic<GideonState> = {
  progress: (state) => state.number / settings.men,

  create(base, demo) {
    // The first three are always clear examples; the others come in a new order each time.
    const later = settings.laps.slice(settings.clearMen);
    for (let i = later.length - 1; i > 0; i--) {
      const k = Math.floor(base.random() * (i + 1));
      [later[i], later[k]] = [later[k], later[i]];
    }
    const pattern = [...settings.laps.slice(0, settings.clearMen), ...later];
    const state: GideonState = {
      ...base,
      gideon: { x: 480, y: 300, facing: 1, moving: false },
      man: nextMan(pattern, 0, base.random),
      number: 0,
      right: 0,
      staying: 0,
      leaving: 0,
      pattern,
    };
    if (!demo) tell(state, 'intro', 10);
    return state;
  },

  step(state, input, seconds) {
    const { gideon, man } = state;
    gideon.moving = input.x !== 0 || input.y !== 0;
    if (input.x) gideon.facing = input.x;
    walk(gideon, input, settings.walkSpeed * seconds);
    gideon.x = clamp(gideon.x, 170, 790);
    gideon.y = clamp(gideon.y, 285, 335);

    man.time += seconds;
    if (man.phase === 'coming') {
      const goal = { x: man.spot, y: BANK };
      const left = Math.hypot(goal.x - man.x, goal.y - man.y);
      if (left < 6) Object.assign(man, { ...goal, phase: 'drinking', time: 0 });
      else walk(man, { x: goal.x - man.x, y: goal.y - man.y }, settings.manSpeed * seconds);
    }
    const near = Math.abs(gideon.x - man.x) < settings.near;
    const clear = man.phase === 'drinking' && man.time > man.hesitation;
    state.hint = man.phase !== 'drinking' ? null : !near ? { key: 'hint.near' } : clear || state.help ? { key: 'hint.choose' } : { key: 'hint.watch' };
    if (man.phase === 'drinking' && near && (input.aHit || input.bHit)) decide(state, input.aHit);
    if (man.phase === 'leaving') {
      walk(man, { x: man.laps ? 1 : -1, y: -0.45 }, settings.manSpeed * 1.3 * seconds);
      if (man.time > 1.3) followingMan(state);
    }
  },
};

function nextMan(pattern: boolean[], number: number, random: () => number): Man {
  return { x: 480, y: 190, spot: SPOTS[(number + Math.floor(random() * 2)) % 3], laps: pattern[number], phase: 'coming', time: 0, hesitation: settings.hesitation[number] };
}

/** A says "he laps from his hand", B says "he kneels down". */
function decide(state: GideonState, saysLaps: boolean) {
  const { man } = state;
  man.phase = 'leaving';
  man.time = 0;
  state.idle = 0;
  if (man.laps) state.staying++;
  else state.leaving++;
  if (saysLaps !== man.laps) {
    mistake(state);
    return emit(state, { sound: 'no', x: man.x, y: man.y - 110, type: man.laps ? 'was-lapping' : 'was-kneeling' });
  }
  state.right++;
  state.score += settings.points;
  emit(state, { sound: 'collect', x: man.x, y: man.y - 90, effect: 'sparkle', text: `+${settings.points}` });
}

function followingMan(state: GideonState) {
  state.number++;
  if (state.number < settings.men) {
    state.man = nextMan(state.pattern, state.number, state.random);
    return;
  }
  state.stars = state.mistakes === 0 ? 3 : state.mistakes === 1 ? 2 : 1;
  state.done = true;
  emit(state, { sound: 'success' });
  tell(state, 'ending', 10);
}

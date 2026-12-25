import { clamp, emit, tell, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export type Kind = 'puddle' | 'rock' | 'branch';

export interface Obstacle {
  x: number;
  kind: Kind;
  passed: boolean;
}

export interface EliaState extends BaseState {
  /** Height above the road. */
  height: number;
  rising: number;
  /** Seconds in which a jump that was pressed too early still counts. */
  wish: number;
  ducking: boolean;
  stumbling: number;
  stumbles: number;
  obstacles: Obstacle[];
  nextObstacle: number;
  stage: number;
  stageTime: number;
  resting: number;
  speed: number;
  /** How far the road has moved, for the scenery. */
  way: number;
  /** Distance to the chariot behind him. It never becomes 0. */
  chariot: number;
}

export const RUNNER_X = 400;
const WIDTH: Record<Kind, number> = { puddle: 30, rock: 20, branch: 26 };
const NEEDED_HEIGHT: Record<Kind, number> = { puddle: 6, rock: 34, branch: 0 };

export const logic: Logic<EliaState> = {
  progress: (state) => (state.stage + state.stageTime / settings.stageSeconds) / settings.speeds.length,

  create(base, demo) {
    const state: EliaState = {
      ...base,
      height: 0,
      rising: 0,
      wish: 0,
      ducking: false,
      stumbling: 0,
      stumbles: 0,
      obstacles: [],
      nextObstacle: 1.4,
      stage: 0,
      stageTime: 0,
      resting: 0,
      speed: settings.speeds[0],
      way: 0,
      chariot: 250,
    };
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    state.stumbling = Math.max(0, state.stumbling - seconds);
    state.resting = Math.max(0, state.resting - seconds);
    const wanted = settings.speeds[state.stage] * (state.stumbling > 0 ? 0.55 : 1);
    state.speed += (wanted - state.speed) * Math.min(1, seconds * 6);
    state.way += state.speed * seconds;

    const onGround = state.height === 0;
    state.ducking = onGround && (input.y === 1 || input.b);
    state.wish = input.aHit ? settings.wishSeconds : Math.max(0, state.wish - seconds);
    if ((state.wish > 0 || input.y === -1) && onGround && !state.ducking) {
      state.wish = 0;
      state.rising = settings.jumpSpeed;
      emit(state, { sound: 'jump', x: RUNNER_X, y: 420, effect: 'dust' });
    }
    if (!onGround || state.rising > 0) {
      state.height = Math.max(0, state.height + state.rising * seconds);
      state.rising -= settings.gravity * seconds;
      if (state.height === 0) {
        state.rising = 0;
        emit(state, { sound: 'step', x: RUNNER_X, y: 425, effect: 'splash' });
      }
    }

    // The chariot comes closer after a stumble and falls back while he runs well.
    const goal = state.stumbling > 0 ? 95 : 250;
    state.chariot = clamp(state.chariot + (goal - state.chariot) * seconds * (state.stumbling > 0 ? 2.2 : 0.7), 90, 260);

    moveObstacles(state, seconds);
    nextStage(state, seconds);
    const near = state.obstacles.find((one) => !one.passed && one.x - RUNNER_X < state.speed * 1.1);
    const beginning = state.stage === 0 && state.stageTime < 14;
    state.hint = near && (beginning || state.help) ? (near.kind === 'branch' ? { key: 'hint.duck', button: 'b' } : { key: 'hint.jump', button: 'a' }) : null;
  },
};

function moveObstacles(state: EliaState, seconds: number) {
  for (const obstacle of state.obstacles) {
    obstacle.x -= state.speed * seconds;
    if (obstacle.passed) continue;
    const touching = Math.abs(obstacle.x - RUNNER_X) < WIDTH[obstacle.kind];
    const safe = obstacle.kind === 'branch' ? state.ducking : state.height > NEEDED_HEIGHT[obstacle.kind];
    // After a stumble he is safe for a moment, so that one mistake does not lead to the next.
    if (touching && state.stumbling > 0) obstacle.passed = true;
    else if (touching && !safe) {
      obstacle.passed = true;
      state.stumbling = settings.stumbleSeconds;
      state.stumbles++;
      state.score = Math.max(0, state.score - settings.stumbleCosts);
      emit(state, { sound: obstacle.kind === 'puddle' ? 'splash' : 'retry', x: RUNNER_X, y: 410, effect: obstacle.kind === 'puddle' ? 'splash' : 'dust', type: 'stumble' });
    } else if (obstacle.x < RUNNER_X - WIDTH[obstacle.kind]) {
      obstacle.passed = true;
      state.idle = 0;
      state.score += settings.points;
      emit(state, { sound: 'collect', x: RUNNER_X, y: 330, text: `+${settings.points}` });
    }
  }
  state.obstacles = state.obstacles.filter((obstacle) => obstacle.x > -120);

  state.nextObstacle -= seconds;
  const stageEnds = state.stageTime > settings.stageSeconds - 2.5;
  if (state.nextObstacle > 0 || state.resting > 0 || stageEnds) return;
  const kinds: Kind[] = state.stage === 0 ? ['puddle', 'rock', 'puddle', 'branch'] : ['puddle', 'rock', 'branch'];
  // The first ones come in a fixed order, so that a child meets each kind once.
  const kind = state.stage === 0 && state.stageTime < 9 ? kinds[Math.floor(state.stageTime / 2.1) % 4] : kinds[Math.floor(state.random() * kinds.length)];
  state.obstacles.push({ x: 1040, kind, passed: false });
  state.nextObstacle = settings.gaps[state.stage] * (0.85 + state.random() * 0.4);
}

function nextStage(state: EliaState, seconds: number) {
  if (state.resting > 0) return;
  state.stageTime += seconds;
  if (state.stageTime < settings.stageSeconds) return;
  state.stageTime = 0;
  if (state.stage === settings.speeds.length - 1) {
    state.stars = state.stumbles <= settings.threeStarsUpTo ? 3 : state.stumbles <= settings.twoStarsUpTo ? 2 : 1;
    state.done = true;
    emit(state, { sound: 'success', type: 'arrived' });
    tell(state, 'ending', 9);
    return;
  }
  state.stage++;
  state.resting = settings.restSeconds;
  state.nextObstacle = 0.8;
  emit(state, { sound: 'star', x: 480, y: 200, effect: 'sparkle', type: 'stage' });
}

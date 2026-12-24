import { clamp, distance, emit, nearest, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

interface Point {
  x: number;
  y: number;
}

export interface RuthState extends BaseState {
  ruth: Point & { facing: number; moving: boolean; picking: number; quick: number; drinking: number };
  ears: (Point & { age: number })[];
  bundles: Point[];
  harvesters: (Point & { direction: number; nextDrop: number })[];
  /** Ears in the basket. */
  basket: number;
  /** After the meal the workers leave extra ears for Ruth. */
  extra: boolean;
  lastPick: number;
  triedBundle: boolean;
}

export const FIELD = { left: 60, right: 860, top: 190, bottom: 455 };
export const JARS = { x: 100, y: 232 };

export const logic: Logic<RuthState> = {
  progress: (state) => state.basket / settings.ears,

  create(base, demo) {
    const state: RuthState = {
      ...base,
      ruth: { x: 300, y: 330, facing: 1, moving: false, picking: 0, quick: 0, drinking: 0 },
      ears: [],
      bundles: [
        { x: 520, y: 225 },
        { x: 700, y: 372 },
        { x: 250, y: 440 },
      ],
      harvesters: [
        { x: 640, y: 250, direction: 1, nextDrop: 2 },
        { x: 480, y: 330, direction: -1, nextDrop: 3 },
        { x: 720, y: 430, direction: -1, nextDrop: 1 },
      ],
      basket: 0,
      extra: false,
      lastPick: -99,
      triedBundle: false,
    };
    const places = [[380, 340], [430, 420], [330, 250], [560, 290]];
    state.ears = places.slice(0, settings.earsAtStart).map(([x, y]) => ({ x, y, age: 9 }));
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    const { ruth } = state;
    moveHarvesters(state, seconds);
    state.ears.forEach((ear) => (ear.age += seconds));
    ruth.picking = Math.max(0, ruth.picking - seconds);
    ruth.drinking = Math.max(0, ruth.drinking - seconds);
    ruth.quick = Math.max(0, ruth.quick - seconds);

    ruth.moving = (input.x !== 0 || input.y !== 0) && ruth.picking === 0 && ruth.drinking === 0;
    if (ruth.moving) {
      walk(ruth, input, (ruth.quick > 0 ? settings.quickSpeed : settings.walkSpeed) * seconds);
      ruth.x = clamp(ruth.x, FIELD.left, FIELD.right);
      ruth.y = clamp(ruth.y, FIELD.top, FIELD.bottom);
      if (input.x) ruth.facing = input.x;
    }

    const ear = nearest(ruth, state.ears);
    const earNear = ear && distance(ruth, ear) < settings.reach;
    const jarsNear = distance(ruth, JARS) < 80;
    const bundleNear = state.bundles.some((bundle) => distance(ruth, bundle) < settings.reach);
    state.hint = earNear ? { key: 'hint.pick', button: 'a' } : jarsNear ? { key: 'hint.drink', button: 'b' } : bundleNear ? { key: 'hint.bundle' } : null;

    if (input.aHit && ruth.picking === 0) {
      if (earNear) pick(state, ear);
      else if (bundleNear) {
        state.triedBundle = true;
        emit(state, { sound: 'no', type: 'shake' });
      }
    }
    if (input.bHit && jarsNear && ruth.drinking === 0) {
      ruth.drinking = 0.8;
      ruth.quick = settings.quickSeconds;
      emit(state, { sound: 'drink', x: ruth.x, y: ruth.y - 50, effect: 'splash' });
    }
  },
};

function pick(state: RuthState, ear: Point) {
  const { ruth } = state;
  state.ears = state.ears.filter((other) => other !== ear);
  state.basket++;
  state.idle = 0;
  ruth.picking = 0.45;
  if (ear.x !== ruth.x) ruth.facing = Math.sign(ear.x - ruth.x);
  const inARow = state.time - state.lastPick < settings.bonusSeconds;
  const points = settings.points + (inARow ? settings.bonus : 0);
  state.lastPick = state.time;
  state.score += points;
  emit(state, { sound: 'collect', x: ear.x, y: ear.y, effect: 'sparkle', text: `+${points}` });

  if (state.basket === settings.mealAfter) {
    state.extra = true;
    tell(state, 'extra', 8);
    emit(state, { sound: 'success', type: 'meal' });
  }
  if (state.basket >= settings.ears) {
    state.stars = state.score >= settings.threeStarsFrom ? 3 : 2;
    state.done = true;
    tell(state, 'ending', 10);
    emit(state, { sound: 'success', type: 'evening' });
  }
}

function moveHarvesters(state: RuthState, seconds: number) {
  for (const harvester of state.harvesters) {
    harvester.x += harvester.direction * settings.harvesterSpeed * seconds;
    if (harvester.x > 830) harvester.direction = -1;
    if (harvester.x < 360) harvester.direction = 1;
    harvester.nextDrop -= seconds;
    if (harvester.nextDrop > 0) continue;
    harvester.nextDrop = (state.extra ? settings.dropSecondsAfterMeal : settings.dropSeconds) * (0.8 + state.random() * 0.5);
    if (state.ears.length >= settings.mostEarsOnGround) continue;
    state.ears.push({
      x: harvester.x - harvester.direction * (34 + state.random() * 30),
      y: clamp(harvester.y + (state.random() - 0.4) * 50, FIELD.top, FIELD.bottom),
      age: 0,
    });
  }
}

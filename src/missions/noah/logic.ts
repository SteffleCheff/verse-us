import { clamp, distance, emit, nearest, tell, waitPoints, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

export interface Animal {
  x: number;
  y: number;
  facing: number;
  moving: boolean;
  female: boolean;
  /** Stopped to nibble. Call it with B. */
  nibbling: boolean;
}

export interface Group {
  kind: string;
  sound: string;
  clean: boolean;
  animals: Animal[];
  phase: 'arriving' | 'waiting' | 'following' | 'boarding' | 'inside';
  /** Where the group waits for Noah. */
  spot: { x: number; y: number };
  strayed: boolean;
}

export interface NoahState extends BaseState {
  noah: { x: number; y: number; facing: number; moving: boolean };
  groups: Group[];
  /** The way Noah walked. The animals follow it. */
  trail: { x: number; y: number }[];
  nextStray: number;
  inside: number;
  doorShut: number;
}

export const RAMP = { x: 646, y: 380 };
const DOOR = { x: 646, y: 300 };
const FIELD = { left: 40, right: 920, top: 300, bottom: 455 };
const SPOTS = [
  { x: 330, y: 330 },
  { x: 130, y: 400 },
  { x: 850, y: 420 },
];

const newGroup = (index: number): Group => {
  const { kind, clean, sound } = settings.groups[index];
  const spot = SPOTS[index % SPOTS.length];
  const side = spot.x > 480 ? 1 : -1;
  // Seven of each clean kind, two of the others.
  const animals = Array.from({ length: clean ? 7 : 2 }, (_, i) => ({ x: 480 + side * (560 + i * 40), y: spot.y + ((i * 17) % 40) - 20, facing: -side, moving: true, female: i % 2 === 1, nibbling: false }));
  return { kind, clean, sound, animals, phase: 'arriving', spot, strayed: false };
};

export const logic: Logic<NoahState> = {
  progress: (state) => state.inside / settings.groups.length,

  create(base, demo) {
    const state: NoahState = {
      ...base,
      noah: { x: 500, y: 410, facing: -1, moving: false },
      groups: [newGroup(0), newGroup(1)],
      trail: [],
      nextStray: settings.straySeconds,
      inside: 0,
      doorShut: 0,
    };
    // The first group is already there, so that the child can start at once.
    state.groups[0].animals.forEach((animal, i) => Object.assign(animal, waitingPlace(state.groups[0], i)));
    if (!demo) tell(state, 'intro', 10);
    return state;
  },

  step(state, input, seconds) {
    if (state.inside === settings.groups.length) return shutDoor(state, seconds);
    const { noah } = state;
    const before = { x: noah.x, y: noah.y };
    if (input.x) noah.facing = input.x;
    walk(noah, input, settings.speed * seconds);
    noah.x = clamp(noah.x, FIELD.left, FIELD.right);
    noah.y = clamp(noah.y, FIELD.top, FIELD.bottom);
    noah.moving = distance(before, noah) > 0.1;
    if (noah.moving) state.trail.unshift({ x: noah.x, y: noah.y });
    state.trail.length = Math.min(state.trail.length, 400);

    state.groups.forEach((group) => moveGroup(state, group, seconds));

    const leading = state.groups.find((group) => group.phase === 'following');
    const waiting = nearest(noah, state.groups.filter((group) => group.phase === 'waiting').map((group) => ({ ...group.spot, group })));
    const canLead = !leading && waiting && distance(noah, waiting) < settings.reach;
    const nibbler = leading?.animals.find((animal) => animal.nibbling);
    state.hint = nibbler ? { key: 'hint.call', button: 'b' } : canLead ? { key: 'hint.lead', button: 'a' } : leading ? { key: 'hint.ramp' } : null;

    if (input.aHit && canLead) {
      waiting.group.phase = 'following';
      state.trail = [{ x: noah.x, y: noah.y }];
      state.nextStray = settings.straySeconds * 0.35;
      state.idle = 0;
      emit(state, { sound: waiting.group.sound, x: waiting.x, y: waiting.y - 60, effect: 'heart' });
    }
    if (input.bHit) {
      emit(state, { sound: 'whoosh', type: 'call', x: noah.x, y: noah.y - 80 });
      if (nibbler && distance(noah, nibbler) < settings.callReach * 2) {
        nibbler.nibbling = false;
        state.idle = 0;
        emit(state, { sound: leading!.sound, x: nibbler.x, y: nibbler.y - 40, effect: 'sparkle' });
      }
    }
    if (leading) {
      stray(state, leading, seconds);
      if (!nibbler && distance(noah, RAMP) < 70) {
        leading.phase = 'boarding';
        emit(state, { sound: 'success' });
      }
    }
  },
};

const waitingPlace = (group: Group, i: number) => ({ x: group.spot.x + ((i % 3) - 1) * 44, y: group.spot.y + Math.floor(i / 3) * 24 - 16 });

function moveTo(animal: Animal, goal: { x: number; y: number }, step: number) {
  const left = distance(animal, goal);
  animal.moving = left > 3;
  if (!animal.moving) return true;
  if (Math.abs(goal.x - animal.x) > 1) animal.facing = Math.sign(goal.x - animal.x);
  walk(animal, { x: goal.x - animal.x, y: goal.y - animal.y }, Math.min(step, left));
  return false;
}

function moveGroup(state: NoahState, group: Group, seconds: number) {
  const step = settings.speed * 1.35 * seconds;
  if (group.phase === 'arriving') {
    const there = group.animals.map((animal, i) => moveTo(animal, waitingPlace(group, i), step));
    if (there.every(Boolean)) {
      group.phase = 'waiting';
      emit(state, { sound: group.sound });
    }
  } else if (group.phase === 'following') {
    let blocked = false;
    group.animals.forEach((animal, i) => {
      // One that nibbles stops all those behind it.
      blocked ||= animal.nibbling;
      const place = state.trail[Math.min(state.trail.length - 1, (i + 1) * settings.spacing + 6)];
      if (blocked || !place) animal.moving = false;
      else moveTo(animal, place, step);
    });
  } else if (group.phase === 'boarding') {
    // One after another up the ramp and through the door.
    group.animals = group.animals.filter((animal, i) => {
      const onRamp = animal.y <= RAMP.y - 6 && Math.abs(animal.x - RAMP.x) <= 40;
      const arrived = moveTo(animal, onRamp ? DOOR : { x: RAMP.x, y: RAMP.y - 10 }, step * (1 - i * 0.05));
      return !(onRamp && arrived);
    });
    if (group.animals.length > 0) return;
    group.phase = 'inside';
    state.inside++;
    state.idle = 0;
    const points = settings.points + (group.strayed ? 0 : settings.neverStrayedBonus);
    state.score += points;
    emit(state, { sound: 'collect', x: DOOR.x, y: DOOR.y - 40, effect: 'sparkle', text: `+${points}` });
    if (state.groups.length < settings.groups.length) state.groups.push(newGroup(state.groups.length));
  }
}

/** From time to time one animal stops to eat. Nothing is lost: it waits until it is called. */
function stray(state: NoahState, group: Group, seconds: number) {
  if (group.animals.some((animal) => animal.nibbling)) return;
  state.nextStray -= seconds;
  if (state.nextStray > 0 || distance(state.noah, RAMP) < 160) return;
  state.nextStray = settings.straySeconds;
  group.animals[Math.floor(state.random() * group.animals.length)].nibbling = true;
  group.strayed = true;
}

function shutDoor(state: NoahState, seconds: number) {
  state.hint = null;
  state.doorShut += seconds;
  if (state.doorShut === seconds) emit(state, { sound: 'wood', type: 'family' });
  if (state.doorShut < 3.4) return;
  state.stars = state.score >= settings.threeStarsFrom ? 3 : 2;
  // The flood is coming.
  state.score += waitPoints(settings.timePoints, state.time, settings.seconds);
  state.done = true;
  emit(state, { sound: 'success' });
  tell(state, 'ending', 10);
}

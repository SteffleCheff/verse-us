import { clamp, distance, emit, nearest, tell, walk, type BaseState, type Logic } from '../../core/game.ts';
import settings from './settings.json';

interface Point {
  x: number;
  y: number;
}

export interface Sheep extends Point {
  facing: number;
  moving: boolean;
  /** grazing on the pasture, straying to the edge, following David, or taken by a wild animal */
  mood: 'grazing' | 'straying' | 'following' | 'taken';
  goal: Point;
  rest: number;
}

export interface Raider extends Point {
  kind: string;
  phase: 'sneaking' | 'carrying' | 'fleeing';
  prey: Sheep;
  facing: number;
  home: Point;
  carriedFor: number;
}

export interface DavidState extends BaseState {
  david: Point & { facing: number; moving: boolean };
  sheep: Sheep[];
  raider: Raider | null;
  nextRaid: number;
  nextStray: number;
  rescued: number;
}

export const PASTURE = { x: 480, y: 340, rx: 205, ry: 98 };
const FIELD = { left: 60, right: 900, top: 200, bottom: 452 };
export const inPasture = (p: Point) => ((p.x - PASTURE.x) / PASTURE.rx) ** 2 + ((p.y - PASTURE.y) / PASTURE.ry) ** 2 < 1;

export const logic: Logic<DavidState> = {
  progress: (state) => state.time / settings.seconds,

  create(base, demo) {
    const sheep = Array.from({ length: settings.sheep }, (_, i): Sheep => {
      const spot = pastureSpot(base.random);
      return { ...spot, facing: i % 2 ? 1 : -1, moving: false, mood: 'grazing', goal: spot, rest: 1 + base.random() * 3 };
    });
    const state: DavidState = {
      ...base,
      david: { x: 480, y: 440, facing: 1, moving: false },
      sheep,
      raider: null,
      nextRaid: 0,
      nextStray: 1.2,
      rescued: 0,
    };
    if (!demo) tell(state, 'intro', 9);
    return state;
  },

  step(state, input, seconds) {
    const { david } = state;
    david.moving = input.x !== 0 || input.y !== 0;
    if (input.x) david.facing = input.x;
    walk(david, input, settings.speed * seconds);
    david.x = clamp(david.x, FIELD.left, FIELD.right);
    david.y = clamp(david.y, FIELD.top, FIELD.bottom);

    state.sheep.forEach((sheep) => moveSheep(state, sheep, seconds));
    sendAstray(state, seconds);
    moveRaider(state, seconds);

    if (input.bHit) {
      emit(state, { sound: 'whoosh', type: 'call', x: david.x, y: david.y - 60 });
      for (const sheep of state.sheep) if (sheep.mood === 'straying' && distance(sheep, david) < settings.callReach) sheep.mood = 'following';
    }
    const { raider } = state;
    const canRescue = raider?.phase === 'carrying' && distance(david, raider) < settings.reach;
    if (input.aHit && canRescue) rescue(state, raider);
    const strays = state.sheep.some((sheep) => sheep.mood === 'straying');
    state.hint = canRescue ? { key: 'hint.rescue', button: 'a' } : raider?.phase === 'carrying' ? { key: 'hint.run' } : strays && (state.time < 14 || state.help) ? { key: 'hint.call', button: 'b' } : null;

    if (state.time < settings.seconds || state.raider) return;
    state.stars = state.score >= settings.threeStarsFrom ? 3 : state.score >= settings.twoStarsFrom ? 2 : 1;
    state.done = true;
    state.hint = null;
    emit(state, { sound: 'success', type: 'evening' });
    tell(state, 'ending', 9);
  },
};

function pastureSpot(random: () => number): Point {
  const [angle, r] = [random() * Math.PI * 2, 0.75 * Math.sqrt(random())];
  return { x: PASTURE.x + Math.cos(angle) * r * PASTURE.rx, y: PASTURE.y + Math.sin(angle) * r * PASTURE.ry };
}

function go(who: Point & { facing: number }, goal: Point, step: number) {
  const left = distance(who, goal);
  if (left < 3) return true;
  if (Math.abs(goal.x - who.x) > 2) who.facing = Math.sign(goal.x - who.x);
  walk(who, { x: goal.x - who.x, y: goal.y - who.y }, Math.min(left, step));
  return false;
}

function moveSheep(state: DavidState, sheep: Sheep, seconds: number) {
  if (sheep.mood === 'taken') return;
  if (sheep.mood === 'following') {
    const place = { x: state.david.x - state.david.facing * 40, y: state.david.y };
    sheep.moving = distance(sheep, state.david) > 52;
    if (sheep.moving) go(sheep, place, settings.speed * 0.92 * seconds);
    if (!inPasture(sheep)) return;
    // Back on the pasture: it goes a little further in and stays.
    Object.assign(sheep, { mood: 'grazing', goal: pastureSpot(state.random), rest: 0 });
    state.score += settings.backPoints;
    state.idle = 0;
    emit(state, { sound: 'collect', x: sheep.x, y: sheep.y - 30, effect: 'heart', text: `+${settings.backPoints}` });
    return;
  }
  sheep.rest -= seconds;
  sheep.moving = sheep.rest <= 0;
  if (!sheep.moving) return;
  const arrived = go(sheep, sheep.goal, settings.sheepSpeed * seconds);
  if (!arrived) return;
  sheep.rest = 2 + state.random() * 4;
  // One that has strayed stays at the edge and eats there. It is never lost.
  if (sheep.mood === 'grazing') sheep.goal = pastureSpot(state.random);
}

function sendAstray(state: DavidState, seconds: number) {
  state.nextStray -= seconds;
  if (state.nextStray > 0) return;
  const [slow, fast] = settings.straySeconds;
  state.nextStray = slow + (fast - slow) * Math.min(1, state.time / settings.seconds);
  const home = state.sheep.filter((sheep) => sheep.mood === 'grazing');
  if (home.length <= 3) return;
  const sheep = home[Math.floor(state.random() * home.length)];
  const side = state.random() < 0.5 ? -1 : 1;
  sheep.mood = 'straying';
  sheep.goal = { x: PASTURE.x + side * (290 + state.random() * 110), y: 230 + state.random() * 210 };
  sheep.rest = 0;
}

function moveRaider(state: DavidState, seconds: number) {
  const { raider, david } = state;
  if (!raider) {
    const next = settings.raids[state.nextRaid];
    if (!next || state.time < next.at) return;
    state.nextRaid++;
    const side = david.x > 480 ? -1 : 1;
    const home = { x: side < 0 ? 40 : 920, y: 250 + state.random() * 170 };
    const free = state.sheep.filter((sheep) => sheep.mood !== 'following');
    const prey = nearest(home, free)!;
    state.raider = { x: home.x + side * 90, y: home.y, kind: next.kind, phase: 'sneaking', prey, facing: -side, home, carriedFor: 0 };
    emit(state, { sound: next.kind, type: 'raider', x: home.x, y: home.y });
    return;
  }
  if (raider.phase === 'sneaking') {
    if (distance(david, raider) < settings.reach) return flee(state, raider);
    if (!go(raider, raider.prey, settings.raiderSpeed * seconds) && distance(raider, raider.prey) > 14) return;
    raider.phase = 'carrying';
    raider.prey.mood = 'taken';
    emit(state, { sound: 'sheep', type: 'taken', x: raider.x, y: raider.y });
  } else if (raider.phase === 'carrying') {
    // It never gets away: at the bushes it stops until David comes.
    raider.carriedFor += seconds;
    go(raider, raider.home, settings.carrySpeed * seconds);
    raider.prey.x = raider.x;
    raider.prey.y = raider.y;
  } else {
    const side = raider.home.x < 480 ? -1 : 1;
    if (go(raider, { x: raider.home.x + side * 120, y: raider.home.y }, settings.raiderSpeed * 2.6 * seconds)) state.raider = null;
  }
}

/** The wild animal runs off when David is there in time. */
function flee(state: DavidState, raider: Raider) {
  raider.phase = 'fleeing';
  state.score += 10;
  state.idle = 0;
  emit(state, { sound: 'whoosh', x: raider.x, y: raider.y - 30, effect: 'dust', text: '+10' });
}

function rescue(state: DavidState, raider: Raider) {
  const points = Math.max(10, Math.round(settings.rescuePoints - raider.carriedFor * settings.rescueLosesPerSecond));
  raider.phase = 'fleeing';
  Object.assign(raider.prey, { mood: 'following', x: raider.x + raider.facing * -10, y: raider.y + 8 });
  state.rescued++;
  state.score += points;
  state.idle = 0;
  emit(state, { sound: 'success', x: raider.x, y: raider.y - 40, effect: 'heart', text: `+${points}` });
}

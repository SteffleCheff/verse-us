import controls from './controls.json';

type Action = 'left' | 'right' | 'up' | 'down' | 'a' | 'b' | 'pause';
export type Axis = -1 | 0 | 1;

/** What one stick and two buttons say at one moment. The demo bot answers in the same form. */
export interface Stick {
  x: Axis;
  y: Axis;
  a: boolean;
  b: boolean;
}

/** The stick plus the moments at which a button went down. This is all a mission sees. */
export interface Controls extends Stick {
  aHit: boolean;
  bHit: boolean;
}

export const NO_INPUT: Controls = { x: 0, y: 0, a: false, b: false, aHit: false, bHit: false };

const HOLD_FOR_PAUSE = 1.5;
const actions = Object.keys(controls.keyboard) as Action[];

/** Adds the "just pressed" moments by comparing with the frame before. */
export class Edges {
  private a = true;
  private b = true;

  next(stick: Stick): Controls {
    const result = { ...stick, aHit: stick.a && !this.a, bHit: stick.b && !this.b };
    this.a = stick.a;
    this.b = stick.b;
    return result;
  }
}

/** For a screen that must be seen for a moment: a press that comes too early is remembered and counts a little later. */
export class Patient {
  private age = 0;
  private pressed = false;

  constructor(private wait = 0.6) {}

  ready(hit: boolean, seconds: number) {
    this.age += seconds;
    this.pressed ||= hit;
    return this.pressed && this.age >= this.wait;
  }
}

class Input {
  private held = new Set<Action>();
  /** Presses since the last frame, so that a very quick tap is never lost. */
  private tapped = new Set<Action>();
  private edges = new Edges();
  private pauseBefore = false;
  private bothHeld = 0;

  /** The stick and buttons in this frame, for every scene. */
  now: Controls = NO_INPUT;
  pauseHit = false;

  start() {
    addEventListener('keydown', (event) => {
      const action = this.actionFor(event.code);
      // Shortcuts of the browser, such as Cmd and A, are not for the game.
      if (!action || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      if (event.repeat) return;
      this.held.add(action);
      this.tapped.add(action);
    });
    addEventListener('keyup', (event) => {
      const action = this.actionFor(event.code);
      if (action) this.held.delete(action);
    });
    addEventListener('blur', () => this.held.clear());
  }

  /** Called once per frame, before any scene looks at the input. */
  update(seconds: number) {
    const on = new Set([...this.held, ...this.tapped, ...this.gamepadActions()]);
    this.tapped.clear();
    const axis = (minus: Action, plus: Action) => (Number(on.has(plus)) - Number(on.has(minus))) as Axis;
    this.now = this.edges.next({ x: axis('left', 'right'), y: axis('up', 'down'), a: on.has('a'), b: on.has('b') });

    const before = this.bothHeld;
    this.bothHeld = this.now.a && this.now.b ? before + seconds : 0;
    const heldLongEnough = before < HOLD_FOR_PAUSE && this.bothHeld >= HOLD_FOR_PAUSE;
    this.pauseHit = heldLongEnough || (on.has('pause') && !this.pauseBefore);
    this.pauseBefore = on.has('pause');
  }

  get secondsBothHeld() {
    return this.bothHeld;
  }

  private actionFor(code: string) {
    return actions.find((action) => controls.keyboard[action].includes(code));
  }

  private gamepadActions(): Action[] {
    const map = controls.gamepad;
    return navigator.getGamepads().flatMap((pad) => {
      if (!pad) return [];
      const [x = 0, y = 0] = pad.axes;
      const pressed = actions.filter((action) => map[action].some((button) => pad.buttons[button]?.pressed));
      if (x < -map.deadZone) pressed.push('left');
      if (x > map.deadZone) pressed.push('right');
      if (y < -map.deadZone) pressed.push('up');
      if (y > map.deadZone) pressed.push('down');
      return pressed;
    });
  }
}

export const input = new Input();

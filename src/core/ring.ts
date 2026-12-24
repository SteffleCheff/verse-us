const TURN_SECONDS = 0.35;
const REPEAT_SECONDS = 0.4;

const mod = (value: number, size: number) => ((value % size) + size) % size;
const smooth = (t: number) => t * t * (3 - 2 * t);
const between = (values: number[], at: number) => {
  const low = Math.min(Math.floor(at), values.length - 1);
  const high = Math.min(low + 1, values.length - 1);
  return values[low] + (values[high] - values[low]) * (at - Math.floor(at));
};

/** An endless ring of cards. It remembers every push of the stick, also during a turn. */
export class Ring {
  /** Position between two cards while turning. */
  position: number;
  private from: number;
  private to: number;
  private progress = 1;
  private waiting = 0;
  private lastPush = 0;
  private heldFor = 0;

  constructor(
    readonly size: number,
    start: number,
  ) {
    this.position = this.from = this.to = start;
  }

  get turning() {
    return this.progress < 1;
  }

  /** The card that is, or will be, in the middle. */
  get selected() {
    return mod(this.to + this.waiting, this.size);
  }

  /** Returns true when a new turn begins. */
  update(stick: number, seconds: number) {
    if (stick !== 0 && stick !== this.lastPush) {
      this.waiting += stick;
      this.heldFor = 0;
    } else if (stick !== 0) {
      this.heldFor += seconds;
      if (this.heldFor >= REPEAT_SECONDS) {
        this.heldFor -= REPEAT_SECONDS;
        this.waiting += stick;
      }
    }
    this.lastPush = stick;

    let started = false;
    if (!this.turning && this.waiting !== 0) {
      const direction = Math.sign(this.waiting);
      this.waiting -= direction;
      this.from = mod(this.to, this.size);
      this.to = this.from + direction;
      this.progress = 0;
      started = true;
    }
    if (this.turning) {
      // Several remembered pushes turn faster, so the ring never lags behind the child.
      this.progress = Math.min(1, this.progress + (seconds / TURN_SECONDS) * (1 + Math.abs(this.waiting)));
      this.position = this.from + (this.to - this.from) * smooth(this.progress);
    }
    return started;
  }

  /** Where a card stands: 0 is the big one, -1 and 1 are its neighbours. */
  offset(index: number) {
    const distance = mod(index - this.position, this.size);
    return distance > this.size / 2 ? distance - this.size : distance;
  }
}

/** Place, size and darkness of a card, all from its offset, so that everything turns together. */
export function pose(offset: number) {
  const away = Math.abs(offset);
  return {
    x: 480 + Math.sign(offset) * between([0, 320, 400, 380], away),
    y: between([292, 300, 300, 300], away),
    scale: between([1, 0.56, 0.34, 0.2], away),
    shade: between([0, 0.3, 0.45, 0.6], away),
    visible: away < 2.6,
    depth: 100 - away * 10,
  };
}

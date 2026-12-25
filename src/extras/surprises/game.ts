import type Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import type { RunningGame } from '../../core/extras.ts';
import { input } from '../../core/input.ts';
import { PERSON } from '../../core/view.ts';

const STILL_SECONDS = 5;
/** In these games a bird sits down on whoever stands still. In Pharaoh's house it is a frog, as Exodus 8:4 says. */
const PERCH: Record<string, string> = { frogs: 'frog', noah: 'bird', ruth: 'bird', david: 'bird', 'lost-sheep': 'bird', manna: 'bird', bread: 'bird', joseph: 'bird', wells: 'bird', nehemiah: 'bird' };

type Move = (seconds: number) => void;

function perch(scene: Phaser.Scene, kind: string, { hero }: RunningGame): Move {
  const guest = scene.add.sprite(0, -80, `core/${kind}`).setScale(2).setOrigin(0.5, 1).setVisible(false);
  const home = { x: 0, y: -80 };
  let still = 0;
  let near = 0;
  return (seconds) => {
    const { x, y, a, b } = input.now;
    still = x || y || a || b ? 0 : still + seconds;
    const sitting = still > STILL_SECONDS;
    if (sitting && near === 0) {
      guest.setPosition(hero.x + 300, -20);
      home.x = guest.x;
    }
    const arrived = near === 1;
    near = Math.max(0, Math.min(1, near + (sitting ? seconds / 1.1 : -seconds / 0.7)));
    if (near === 1 && !arrived) audio.play(kind);
    const head = hero.y - hero.displayHeight + 10;
    const [fromX, fromY] = kind === 'frog' ? [hero.x + 70, hero.y] : [home.x, home.y];
    const hop = kind === 'frog' ? Math.sin(near * Math.PI) * 60 : 0;
    guest.setPosition(Math.round((fromX + (hero.x - fromX) * near) / 2) * 2, Math.round((fromY + (head - fromY) * near - hop) / 2) * 2);
    const frame = near === 1 ? (kind === 'frog' ? Math.floor(scene.time.now / 500) % 2 : 2) : kind === 'frog' ? 2 : Math.floor(scene.time.now / 90) % 2;
    guest.setVisible(near > 0).setFlipX(sitting).setFrame(frame).setDepth(hero.depth + 1);
  };
}

/** Somebody who comes once, from "from" to "to", when "when" is true. */
function visitor(scene: Phaser.Scene, key: string, y: number, [from, to]: [number, number], speed: number, depth: number, sound: string, when: () => boolean): Move {
  let sprite: Phaser.GameObjects.Sprite | undefined;
  let way = 0;
  let over = false;
  return (seconds) => {
    if (over) return;
    if (!sprite) {
      if (!when()) return;
      sprite = scene.add.sprite(from, y, key).setScale(2).setOrigin(0.5, 1).setDepth(depth).setFlipX(to < from);
      audio.play(sound);
    }
    way += seconds * speed;
    sprite.x = Math.round((from + Math.sign(to - from) * way) / 2) * 2;
    const frames = sprite.texture.frameTotal - 1;
    sprite.setFrame(frames > 6 ? PERSON.walk[Math.floor(scene.time.now / 110) & 3] : Math.floor(scene.time.now / 320) % frames);
    if (way < Math.abs(to - from)) return;
    sprite.destroy();
    over = true;
  };
}

/** What happens only in one game. */
const ONCE: Record<string, (scene: Phaser.Scene, game: RunningGame) => Move> = {
  // Two snails set out early and reach the ark just in time.
  noah: (scene, { run }) => visitor(scene, 'surprises/snails', 372, [-30, 640], 11, 372, 'tick', () => run.progress > 0.02),
  // Nehemiah 4:3: the enemies joked that even a fox could break this wall. It holds.
  nehemiah: (scene, { run }) => visitor(scene, 'core/fox', 226, [-30, 990], 190, -500, 'step', () => run.state.done),
  // A rabbit lives in the barley that is still standing.
  ruth: (scene, { hero }) => visitor(scene, 'core/rabbit', 330, [880, -40], 260, 330, 'rustle', () => hero.x > 800),
  // Late in the march a lamb comes along.
  jericho: (scene, { run }) => visitor(scene, 'core/sheep', 520, [-30, 990], 60, 650, 'sheep', () => run.progress > 0.55),
};

export function game(scene: Phaser.Scene, running: RunningGame): Move {
  const moves = [PERCH[running.mission] && running.hero && perch(scene, PERCH[running.mission], running), ONCE[running.mission]?.(scene, running)];
  return (seconds) => moves.forEach((move) => move && move(seconds));
}

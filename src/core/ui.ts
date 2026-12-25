import Phaser from 'phaser';
import { saved } from './storage.ts';
import { HEIGHT, UI, WIDTH } from './palette.ts';
import type { Stick } from './input.ts';
import { FONTS, PixelText, type FontName } from './pixel-text.ts';

type Scene = Phaser.Scene;
export type TextStyle = 'huge' | 'name' | 'text';

const fontFiles = import.meta.glob<string>('./fonts/*.ttf', { eager: true, query: '?url', import: 'default' });
const families: Record<string, string> = {
  'jersey-10-400': 'Jersey 10',
  'jersey-15-400': 'Jersey 15',
  'jersey-20-400': 'Jersey 20',
  'tiny5-variable': 'Tiny5',
};

export async function loadFonts() {
  await Promise.all(
    Object.entries(fontFiles).map(async ([path, url]) => {
      const family = families[path.slice('./fonts/'.length, -'.ttf'.length)];
      document.fonts.add(await new FontFace(family, `url("${url}")`).load());
    }),
  );
}

export interface LabelOptions {
  color?: string;
  /** The text wraps at this width. */
  width?: number;
  height?: number;
  align?: 'left' | 'center';
  russian?: boolean;
}

/** Text on the pixel grid. A name that does not fit is drawn with the smaller letters. */
export function label(scene: Scene, x: number, y: number, text: string, style: TextStyle, options: LabelOptions = {}) {
  const { width, height, color = UI.white, align = 'center', russian = saved.language === 'ru' } = options;
  const big = style === 'name' || (saved.bigText && width);
  const fonts: FontName[] = russian ? (style === 'huge' ? ['hugeRussian', 'russian'] : ['russian']) : style === 'huge' ? ['huge', 'big', 'normal'] : big ? ['big', 'normal'] : ['normal'];
  let object!: PixelText;
  for (const font of fonts) {
    object?.destroy();
    object = new PixelText(scene, x, y, text, font, { color, align, wordWrap: width ? { width: width / 2 } : undefined });
    const { letter, line } = FONTS[font];
    const tall = 2 * ((object.getWrappedText().length - 1) * line + letter);
    if ((!width || object.displayWidth <= width) && (!height || tall <= height)) break;
    if (import.meta.env.DEV && font === fonts.at(-1)) console.warn(`does not fit: ${text} (${object.displayWidth} x ${tall} in ${width} x ${height})`);
  }
  // Lines of about the same length: no single word is left alone in the last one.
  const lines = object.getWrappedText().length;
  if (width && lines > 1) {
    let half = width / 2;
    while (half > 50 && object.setWordWrapWidth(half - 8).getWrappedText().length === lines && object.width <= half - 8) half -= 8;
    object.setWordWrapWidth(half);
    // Without the space at the end of each line, which would push it out of the middle.
    const wrapped = object.getWrappedText().map((one) => one.trim());
    object.setWordWrapWidth(null).setText(wrapped);
  }
  return object.setOrigin(align === 'left' ? 0 : 0.5, 0.5);
}

/** A large word with a dark outline, straight on the picture without a frame. */
export const bigWord = (scene: Scene, x: number, y: number, text: string, color: string = UI.white) => label(scene, x, y, text, 'name', { color }).setStroke('#160906', 6);

/** Fills a rectangle whose corners are cut in square steps, as in the pixel frames of the cards. */
function stepped(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, cut: number, step: number) {
  for (let i = 0; i < cut; i += step) {
    g.fillRect(x + cut - i, y + i, w - 2 * (cut - i), step);
    g.fillRect(x + cut - i, y + h - i - step, w - 2 * (cut - i), step);
  }
  g.fillRect(x, y + cut, w, h - 2 * cut);
}

export interface PanelOptions {
  fill?: number;
  border?: number;
  cut?: number;
  alpha?: number;
  shadow?: boolean;
}

/** The blue frame of cards, buttons and text boxes. x and y are the centre. */
export function drawPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, options: PanelOptions = {}) {
  const { fill = UI.card, border = UI.border, cut = 12, alpha = 1, shadow = true } = options;
  // Everything starts on a full point of the picture.
  const left = Math.round((x - w / 2) / 2) * 2;
  const top = Math.round((y - h / 2) / 2) * 2;
  const layer = (color: number, inset: number, opacity = alpha) => {
    g.fillStyle(color, opacity);
    stepped(g, left + inset, top + inset, w - 2 * inset, h - 2 * inset, Math.max(2, cut - (inset >> 1)), 2);
  };
  if (shadow) {
    g.fillStyle(0x000000, 0.3);
    stepped(g, left + 4, top + 6, w, h, cut, 2);
  }
  layer(UI.dark, 0);
  layer(border, 2);
  // The light comes from the top left: a pale line on the upper edge.
  g.fillStyle(UI.edge, alpha).fillRect(left + cut + 2, top + 2, w - 2 * cut - 4, 2);
  layer(UI.navy, 4);
  layer(fill, 6);
}

export function panel(scene: Scene, x: number, y: number, w: number, h: number, options?: PanelOptions) {
  const g = scene.add.graphics();
  drawPanel(g, x, y, w, h, options);
  return g;
}

/** A round cabinet button: A is red, B is yellow. The letter is there too, so colour is not the only sign. */
export function roundButton(scene: Scene, x: number, y: number, button: 'a' | 'b', radius = 16) {
  const g = scene.add.graphics();
  const cap = scene.add.container(0, 0);
  const color = button === 'a' ? UI.red : UI.yellow;
  g.fillStyle(UI.dark).fillCircle(0, 4, radius + 2);
  const top = scene.add.graphics();
  top.fillStyle(UI.dark).fillCircle(0, 0, radius + 1);
  top.fillStyle(color).fillCircle(0, 0, radius - 1);
  top.fillStyle(0xffffff, 0.35).fillRect(-radius / 2, -radius * 0.7, radius * 0.7, 3);
  const letter = label(scene, 0, 0, button.toUpperCase(), radius > 18 ? 'name' : 'text', {
    color: button === 'a' ? '#FFFFFF' : '#3A2503',
    russian: false,
  });
  cap.add([top, letter]);
  const whole = scene.add.container(x, y, [g, cap]);
  return Object.assign(whole, { press: (down: boolean) => cap.setY(down ? 4 : 0) });
}

/** The drawn stick of the demo screen. */
export function drawnStick(scene: Scene, x: number, y: number) {
  const base = scene.add.graphics();
  base.fillStyle(UI.dark).fillEllipse(0, 14, 50, 24);
  base.fillStyle(0x3b4a7a).fillEllipse(0, 11, 44, 19);
  const shaft = scene.add.graphics();
  const ball = scene.add.graphics();
  ball.fillStyle(UI.dark).fillCircle(0, 0, 13);
  ball.fillStyle(UI.red).fillCircle(0, 0, 11);
  ball.fillStyle(0xffffff, 0.45).fillRect(-6, -7, 6, 4);
  const whole = scene.add.container(x, y, [base, shaft, ball]);
  const show = (stick: Pick<Stick, 'x' | 'y'>) => {
    ball.setPosition(stick.x * 13, -13 + stick.y * 9);
    shaft.clear().lineStyle(6, 0xaab6d8).lineBetween(0, 9, ball.x, ball.y);
  };
  show({ x: 0, y: 0 });
  return Object.assign(whole, { show });
}

/** A button with its frame, such as "B Zurück". */
export function buttonBar(scene: Scene, x: number, y: number, button: 'a' | 'b', text: string, width = 200) {
  const frame = panel(scene, 0, 0, width, 44, { cut: 8 });
  const round = roundButton(scene, -width / 2 + 28, -1, button, 13);
  const words = label(scene, 16, 0, text, 'text', { width: width - 66, height: 34 });
  return scene.add.container(x, y, [frame, round, words]);
}

/** A small heart: hard games show how many mistakes are left. */
export const heart = (scene: Scene, x: number, y: number) => scene.add.image(x, y, 'core/heart').setScale(2);

/** The golden frame around the chosen card. It shines a little. */
export function selection(g: Phaser.GameObjects.Graphics, card: { x: number; y: number }, size: { width: number; height: number }, time: number) {
  const { width, height } = size;
  g.clear().lineStyle(8, 0xf6cf55, 0.8 + 0.2 * Math.sin(time / 180)).strokeRect(card.x - width / 2 - 5, card.y - height / 2 - 5, width + 10, height + 10);
}

/** Fades to black, then starts the next scene. */
export function go(scene: Scene, next: string, data: object = {}) {
  if (scene.data.get('leaving')) return;
  scene.data.set('leaving', true);
  scene.cameras.main.fadeOut(180, 0, 0, 0);
  // The old screen still runs for one more frame, so only arrive() ends the leaving.
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(next, data));
}

export function arrive(scene: Scene) {
  scene.data.set('leaving', false);
  scene.cameras.main.setOrigin(0).setZoom(0.5).fadeIn(200, 0, 0, 0);
}

export const leaving = (scene: Scene) => Boolean(scene.data.get('leaving'));

/** The sunny landscape with slow clouds, behind title, language choice and menus. */
export function landscape(scene: Scene) {
  scene.add.image(WIDTH / 2, HEIGHT / 2, 'core/background').setDisplaySize(WIDTH, HEIGHT).setDepth(-1000);
}

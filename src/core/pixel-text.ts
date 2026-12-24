import Phaser from 'phaser';

/**
 * Text on the pixel grid of the pictures. Each font has one size at which its squares are
 * exactly one picture point. "letter" is the height of a capital, "line" the way to the next line.
 */
export const FONTS = {
  huge: { family: 'Jersey 20', size: 34, letter: 20, line: 26 },
  big: { family: 'Jersey 15', size: 27, letter: 15, line: 19 },
  normal: { family: 'Jersey 10', size: 1400 / 75, letter: 10, line: 14 },
  /** Jersey has no Russian letters. Tiny5 is very small, so its squares are two or three points wide. */
  russian: { family: 'Tiny5', size: 16, letter: 10, line: 14 },
  hugeRussian: { family: 'Tiny5', size: 24, letter: 15, line: 21 },
} as const;
export type FontName = keyof typeof FONTS;

export class PixelText extends Phaser.GameObjects.Text {
  private ready = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    private font: FontName,
    style: Phaser.Types.GameObjects.Text.TextStyle,
  ) {
    const { family, size, line } = FONTS[font];
    // A family name that ends in a number is only valid in quotes.
    super(scene, Math.round(x / 2) * 2, Math.round(y / 2) * 2, text, { ...style, fontFamily: `"${family}"`, fontSize: `${size}px` });
    for (const name of ['fillText', 'strokeText'] as const) {
      const draw = this.context[name].bind(this.context);
      this.context[name] = (words: string, left: number, top: number) => draw(words, Math.round(left), Math.round(top));
    }
    this.ready = true;
    this.setLineSpacing(line - this.metrics.fontSize).setScale(2);
    scene.add.existing(this);
  }

  private get metrics() {
    return this.style.getTextMetrics() as { ascent: number; fontSize: number };
  }

  /** The outline is given in points of the screen, as everything else. */
  setStroke(color: string, thickness: number) {
    return super.setStroke(color, Math.round(thickness / 4) * 2);
  }

  updateText() {
    super.updateText();
    if (!this.ready) return this;
    // The browser smooths the edges of letters. Only full points stay.
    const picture = this.context.getImageData(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 3; i < picture.data.length; i += 4) picture.data[i] = picture.data[i] > 200 ? 255 : 0;
    this.context.putImageData(picture, 0, 0);
    this.frame.source.update();
    return this;
  }

  /** The middle of the text is the middle of its capitals, on a full point. */
  updateDisplayOrigin() {
    super.updateDisplayOrigin();
    if (!this.ready) return this;
    const { letter, line } = FONTS[this.font];
    const lines = this.getWrappedText().length;
    // The setters of Phaser would change originX and originY as well, and break them for an empty text.
    const place = this as unknown as { _displayOriginX: number; _displayOriginY: number };
    place._displayOriginX = Math.round(place._displayOriginX);
    if (this.originY === 0.5) place._displayOriginY = Math.round(this.metrics.ascent + this.style.strokeThickness / 2 + ((lines - 1) * line - letter) / 2);
    return this;
  }
}

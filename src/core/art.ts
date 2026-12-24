import type Phaser from 'phaser';

const files = import.meta.glob<string>(['./art/*.png', '../missions/*/art/*.png', '../extras/*/art/*.png'], {
  eager: true,
  query: '?url',
  import: 'default',
});

/** "ruth/card" for missions/ruth/art/card.png, "core/logo" for core/art/logo.png. */
function parse(path: string) {
  const [, folder, file] = /(?:\/([^/]+))?\/art\/(.+)\.png$/.exec(path)!;
  const [, name, width, height] = /^(.+?)(?:\.(\d+)x(\d+))?$/.exec(file)!;
  return { key: `${folder ?? 'core'}/${name}`, width: Number(width), height: Number(height) };
}

/** Loads every picture. A name such as "ruth.24x34.png" is a sheet of frames, 24 x 34 pixels each. */
export function loadArt(scene: Phaser.Scene) {
  for (const [path, url] of Object.entries(files)) {
    const { key, width, height } = parse(path);
    if (width) scene.load.spritesheet(key, url, { frameWidth: width, frameHeight: height });
    else scene.load.image(key, url);
  }
}

const CARD_RATIO = 74 / 156;

/** A card can be one picture, or several of the same size below each other that make a small animation. */
export function prepareCards(scene: Phaser.Scene) {
  for (const path of Object.keys(files)) {
    const { key } = parse(path);
    if (!key.endsWith('/card') || !scene.textures.exists(key)) continue;
    const texture = scene.textures.get(key);
    const { width, height } = texture.source[0];
    const frames = Math.max(1, Math.round(height / (width * CARD_RATIO)));
    for (let i = 0; i < frames; i++) texture.add(i, 0, 0, Math.floor((i * height) / frames), width, Math.floor(height / frames));
  }
}

export function cardFrames(scene: Phaser.Scene, mission: string) {
  return scene.textures.exists(`${mission}/card`) ? scene.textures.get(`${mission}/card`).frameTotal - 1 : 0;
}

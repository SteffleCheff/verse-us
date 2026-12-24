import Phaser from 'phaser';
import { loadArt, prepareCards } from '../art.ts';
import { input } from '../input.ts';
import { missionById } from '../missions.ts';
import { loadFonts } from '../ui.ts';

export class Boot extends Phaser.Scene {
  private fonts?: Promise<void>;

  constructor() {
    super('Boot');
  }

  preload() {
    this.fonts = loadFonts();
    loadArt(this);
  }

  async create() {
    prepareCards(this);
    await this.fonts;
    input.start();
    // While developing, ?mission=ruth opens one game directly.
    const wanted = import.meta.env.DEV ? new URLSearchParams(location.search).get('mission') : null;
    if (wanted && missionById(wanted)) this.scene.start('Play', { mission: wanted });
    else this.scene.start('Title');
  }
}

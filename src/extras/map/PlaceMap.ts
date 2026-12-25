import Phaser from 'phaser';
import { audio } from '../../core/audio.ts';
import { goOn, type GameResult } from '../../core/extras.ts';
import { scripture, translate } from '../../core/i18n.ts';
import { Patient, input } from '../../core/input.ts';
import { UI } from '../../core/palette.ts';
import { arrive, label, leaving, panel, roundButton } from '../../core/ui.ts';
import data from './places.json';

interface Place {
  map: 'near' | 'wide';
  name: string;
  lat: number;
  lon: number;
  scripture: string;
  person: string;
  /** Only when there is no exact spot: a sentence about it, and the size of the ring around the area. */
  note?: string;
  ring?: number;
  /** A label of the map that is another name for the same place. */
  hides?: string;
}

export class PlaceMap extends Phaser.Scene {
  private result!: GameResult;
  private patient = new Patient();
  private person!: Phaser.GameObjects.Sprite;

  constructor() {
    super('PlaceMap');
  }

  create(result: GameResult) {
    arrive(this);
    this.result = result;
    this.patient = new Patient();
    const place = (data.places as Record<string, Place>)[result.mission];
    const map = data.maps[place.map];
    const at = ({ lat, lon }: { lat: number; lon: number }) => [Math.round((lon - map.west) * map.perLon) * 2, Math.round((map.north - lat) * map.perLat) * 2];
    const text = (key: string) => translate('map', key);
    this.add.image(480, 270, `map/${place.map}`).setScale(2);

    for (const other of map.labels) {
      if (other.name === place.name || other.name === place.hides) continue;
      const [x, y] = at(other);
      if (other.town) this.add.rectangle(x, y, 8, 8, UI.dark);
      const words = label(this, x, y, text(other.name), 'text').setStroke('#160906', 4);
      if (other.town) words.x += words.displayWidth / 2 + 14;
    }

    const [x, y] = at(place);
    const ring = this.add.ellipse(x, y, (place.ring ?? 12) * 2, (place.ring ?? 12) * 1.5).setStrokeStyle(4, 0xc43a2b);
    if (place.note) ring.setFillStyle(0xffd95a, 0.35);
    this.tweens.add({ targets: ring, alpha: 0.5, duration: 600, yoyo: true, repeat: -1 });
    this.person = this.add.sprite(x, y, `core/${place.person}`).setScale(2).setOrigin(0.5, 1).setData('y', y);
    const name = label(this, 0, 0, text(place.name), 'name', { color: UI.gold });
    const width = name.displayWidth + 28;
    // Above the person, or below at the upper edge, or to the right where the box at the bottom is near.
    const beside = y > 330;
    const nameX = beside ? x + 32 + width / 2 : Phaser.Math.Clamp(x, width / 2 + 8, 952 - width / 2);
    this.add.container(nameX, beside ? y - 28 : y < 112 ? y + 50 : y - 92, [panel(this, 0, 0, width, 40, { cut: 8 }), name]);

    const top = place.note ? 352 : 436;
    panel(this, 236, (top + 528) / 2, 440, 528 - top, { cut: 14 });
    label(this, 236, top + 28, text('title'), 'name', { width: 410 });
    label(this, 236, top + 64, scripture(place.scripture), 'text', { color: UI.soft });
    if (place.note) label(this, 236, top + 122, text(place.note), 'text', { width: 410, height: 84 });
    roundButton(this, 920, 500, 'a', 22);
  }

  update(time: number, delta: number) {
    this.person.y = this.person.getData('y') - Math.round(Math.abs(Math.sin(time / 300)) * 4) * 2;
    if (leaving(this) || !this.patient.ready(input.now.aHit, delta / 1000)) return;
    audio.play('confirm');
    goOn(this, this.result, 'map');
  }
}

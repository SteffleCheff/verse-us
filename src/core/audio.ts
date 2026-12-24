import { saved } from './storage.ts';

type Wave = OscillatorType;
/** Notes as [frequency in Hz, start in seconds, length in seconds], one wave form, loudness. */
interface Sound {
  wave: Wave;
  volume: number;
  notes: [number, number, number][];
  slide?: number;
  noise?: number;
}

const sounds: Record<string, Sound> = {
  turn: { wave: 'triangle', volume: 0.25, notes: [[330, 0, 0.05], [440, 0.05, 0.06]] },
  confirm: { wave: 'square', volume: 0.12, notes: [[523, 0, 0.07], [784, 0.07, 0.13]] },
  back: { wave: 'square', volume: 0.1, notes: [[440, 0, 0.07], [330, 0.07, 0.1]] },
  collect: { wave: 'square', volume: 0.13, notes: [[784, 0, 0.05], [1047, 0.05, 0.12]] },
  success: { wave: 'triangle', volume: 0.3, notes: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.35]] },
  retry: { wave: 'triangle', volume: 0.25, notes: [[392, 0, 0.12], [330, 0.12, 0.18]] },
  star: { wave: 'triangle', volume: 0.3, notes: [[988, 0, 0.08], [1319, 0.08, 0.3]] },
  no: { wave: 'triangle', volume: 0.22, notes: [[294, 0, 0.09], [262, 0.1, 0.12]] },
  step: { wave: 'triangle', volume: 0.2, notes: [[130, 0, 0.05]] },
  jump: { wave: 'square', volume: 0.11, notes: [[330, 0, 0.14]], slide: 1.9 },
  drink: { wave: 'sine', volume: 0.3, notes: [[500, 0, 0.07], [600, 0.12, 0.07], [720, 0.24, 0.09]], slide: 1.3 },
  splash: { wave: 'sine', volume: 0.1, notes: [[300, 0, 0.1]], noise: 0.25 },
  wood: { wave: 'square', volume: 0.1, notes: [[180, 0, 0.04], [120, 0.03, 0.05]] },
  stone: { wave: 'triangle', volume: 0.35, notes: [[110, 0, 0.09]], noise: 0.08 },
  rustle: { wave: 'sine', volume: 0, notes: [[100, 0, 0.1]], noise: 0.16 },
  rumble: { wave: 'sawtooth', volume: 0.1, notes: [[55, 0, 1.2], [48, 0.5, 1.4]], noise: 1.6 },
  horn: { wave: 'sawtooth', volume: 0.14, notes: [[220, 0, 0.25], [330, 0.22, 0.7]] },
  drum: { wave: 'sine', volume: 0.5, notes: [[95, 0, 0.12]], slide: 0.6 },
  tick: { wave: 'square', volume: 0.1, notes: [[1200, 0, 0.03]] },
  knock: { wave: 'square', volume: 0.14, notes: [[150, 0, 0.05], [150, 0.16, 0.05], [150, 0.32, 0.05]] },
  sheep: { wave: 'sawtooth', volume: 0.16, notes: [[392, 0, 0.1], [370, 0.1, 0.1], [385, 0.2, 0.1], [350, 0.3, 0.16]] },
  lion: { wave: 'sawtooth', volume: 0.12, notes: [[98, 0, 0.6]], slide: 0.7, noise: 0.2 },
  bear: { wave: 'sawtooth', volume: 0.17, notes: [[82, 0, 0.35], [70, 0.3, 0.4]], slide: 0.8 },
  frog: { wave: 'square', volume: 0.13, notes: [[160, 0, 0.06], [210, 0.09, 0.1]], slide: 1.3 },
  bird: { wave: 'sine', volume: 0.18, notes: [[1760, 0, 0.06], [2093, 0.09, 0.06], [1865, 0.18, 0.08]], slide: 1.2 },
  elephant: { wave: 'sawtooth', volume: 0.15, notes: [[330, 0, 0.45]], slide: 1.6 },
  cow: { wave: 'sawtooth', volume: 0.15, notes: [[147, 0, 0.6]], slide: 0.8 },
  whoosh: { wave: 'sine', volume: 0, notes: [[100, 0, 0.1]], noise: 0.35 },
};

/** Calm loops: seconds per step, melody and bass as half tones above A3, null is a pause. After playing the first part twice comes the second. */
const _ = null;
type Line = (number | null)[];
const tracks: Record<string, { step: number; melody: Line; melody2: Line; bass: Line; bass2: Line; drum?: Line }> = {
  menu: {
    step: 0.22,
    melody: [3, _, 7, _, 10, _, 7, _, 12, _, 10, _, 7, _, 5, _, 3, _, 5, _, 7, _, 10, _, 7, _, _, _, 5, _, _, _],
    melody2: [12, _, 7, _, 3, _, 7, _, 8, _, 12, _, 8, _, 3, _, 7, _, 10, _, 15, _, 10, _, 14, _, 12, _, 10, _, _, _],
    bass: [-9, _, _, _, -2, _, _, _, -4, _, _, _, 3, _, _, _, -9, _, _, _, -2, _, _, _, -7, _, _, _, -2, _, _, _],
    bass2: [-12, _, _, _, -5, _, _, _, -4, _, _, _, 3, _, _, _, -9, _, _, _, -2, _, _, _, -2, _, _, _, -2, _, _, _],
  },
  calm: {
    step: 0.28,
    melody: [7, _, _, 5, 3, _, _, _, 0, _, 3, _, 5, _, _, _, 7, _, _, 10, 7, _, _, _, 5, _, 3, _, 0, _, _, _],
    melody2: [8, _, _, 7, 3, _, _, _, 10, _, 7, _, 3, _, _, _, 5, _, _, 8, 12, _, _, _, 10, _, _, _, 2, _, _, _],
    bass: [-9, _, _, _, -9, _, _, _, -12, _, _, _, -7, _, _, _, -9, _, _, _, -4, _, _, _, -7, _, _, _, -12, _, _, _],
    bass2: [-4, _, _, _, -4, _, _, _, -9, _, _, _, -9, _, _, _, -7, _, _, _, -7, _, _, _, -2, _, _, _, -2, _, _, _],
  },
  run: {
    step: 0.145,
    melody: [0, _, 0, 3, 5, _, 7, _, 5, _, 3, _, 0, _, -2, _, 0, _, 0, 3, 5, _, 7, _, 10, _, 7, _, 5, _, 3, _],
    melody2: [8, _, 8, 7, 8, _, 12, _, 7, _, 7, 5, 7, _, 10, _, 5, _, 5, 8, 12, _, 8, _, 7, _, 10, _, 7, _, 2, _],
    bass: [-12, _, -12, _, -12, _, -12, _, -9, _, -9, _, -9, _, -9, _, -4, _, -4, _, -4, _, -4, _, -2, _, -2, _, -2, _, -2, _],
    bass2: [-4, _, -4, _, -4, _, -4, _, -9, _, -9, _, -9, _, -9, _, -7, _, -7, _, -7, _, -7, _, -5, _, -5, _, -5, _, -5, _],
    drum: [1, _, _, _, 1, _, _, _],
  },
  work: {
    step: 0.2,
    melody: [0, _, 3, _, 5, _, 3, _, 7, _, 5, _, 3, _, _, _, 0, _, 3, _, 5, _, 7, _, 5, _, 3, _, 0, _, _, _],
    melody2: [12, _, 7, _, 3, _, 7, _, 8, _, _, _, 3, _, _, _, 10, _, 7, _, 3, _, 7, _, 5, _, 2, _, -2, _, _, _],
    bass: [-12, _, _, _, -5, _, _, _, -9, _, _, _, -2, _, _, _, -12, _, _, _, -5, _, _, _, -7, _, _, _, -12, _, _, _],
    bass2: [-12, _, _, _, -5, _, _, _, -4, _, _, _, -4, _, _, _, -9, _, _, _, -9, _, _, _, -2, _, _, _, -2, _, _, _],
    drum: [1, _, _, _, _, _, 1, _],
  },
  night: {
    step: 0.32,
    melody: [0, _, _, 7, _, _, 5, _, 3, _, _, _, 2, _, _, _, 0, _, _, 3, _, _, 7, _, 5, _, _, _, _, _, _, _],
    melody2: [8, _, _, 3, _, _, 0, _, 7, _, _, 3, _, _, _, _, 5, _, _, 8, _, _, 5, _, 7, _, _, _, 2, _, _, _],
    bass: [-12, _, _, _, _, _, _, _, -9, _, _, _, _, _, _, _, -4, _, _, _, _, _, _, _, -5, _, _, _, _, _, _, _],
    bass2: [-4, _, _, _, _, _, _, _, -9, _, _, _, _, _, _, _, -7, _, _, _, _, _, _, _, -5, _, _, _, _, _, _, _],
  },
};

const voices = import.meta.glob<string>('../missions/*/voice/*.mp3', { eager: true, query: '?url', import: 'default' });

class Audio {
  private context?: AudioContext;
  private master?: GainNode;
  private music?: GainNode;
  private track = '';
  private position = 0;
  private nextStep = 0;
  private speech?: HTMLAudioElement;
  /** How many voices of the music play: creation adds one for every finished day. */
  layers = 3;

  /** Browsers allow sound only after a key press, so the title screen calls this. */
  unlock() {
    if (this.context) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.connect(this.context.destination);
    this.music = this.context.createGain();
    // Quieter than the sounds, so that a child hears what it does.
    this.music.connect(new GainNode(this.context, { gain: 0.6 })).connect(this.master);
    this.setVolume(saved.volume);
    window.setInterval(() => this.schedule(), 60);
  }

  setVolume(volume: number) {
    if (this.master) this.master.gain.value = volume;
  }

  play(name: string) {
    const sound = sounds[name];
    if (!sound) throw new Error(`Unknown sound "${name}"`);
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;
    for (const [frequency, start, length] of sound.notes) {
      this.note(frequency, now + start, length, sound.wave, sound.volume, this.master, sound.slide);
    }
    if (sound.noise) this.noise(now, sound.noise);
  }

  loop(track: string) {
    if (track === this.track) return;
    if (track && !tracks[track]) throw new Error(`Unknown music "${track}"`);
    this.track = track;
    this.position = 0;
    this.layers = 3;
    this.nextStep = (this.context?.currentTime ?? 0) + 0.1;
  }

  /** Quieter while a guide explains the game. */
  setMusicLevel(level: number) {
    if (this.music && this.context) this.music.gain.setTargetAtTime(level, this.context.currentTime, 0.1);
  }

  /** Plays a recorded sentence if there is one. Without a file the pictures explain the game. */
  say(mission: string, key: string) {
    this.speech?.pause();
    const url = voices[`../missions/${mission}/voice/${key}.${saved.language}.mp3`];
    if (!url) return;
    this.speech = new globalThis.Audio(url);
    this.speech.volume = saved.volume;
    this.speech.play().catch(() => {});
  }

  hush() {
    this.speech?.pause();
  }

  private schedule() {
    const track = tracks[this.track];
    if (!track || !this.context || !this.music) return;
    // After a pause of the browser tab the missed notes are skipped.
    this.nextStep = Math.max(this.nextStep, this.context.currentTime);
    while (this.nextStep < this.context.currentTime + 0.2) {
      const at = this.nextStep;
      const pick = (line?: Line) => line?.[this.position % line.length] ?? null;
      const second = Math.floor(this.position / 32) % 3 === 2;
      const [melody, bass, drum] = [pick(second ? track.melody2 : track.melody), pick(second ? track.bass2 : track.bass), pick(track.drum)];
      const hz = (halfTones: number) => 220 * 2 ** (halfTones / 12);
      if (bass !== null) this.note(hz(bass), at, track.step * 3, 'triangle', 0.14, this.music);
      if (melody !== null && this.layers > 1) this.note(hz(melody), at, track.step * 1.7, 'triangle', 0.1, this.music);
      if (melody !== null && this.layers > 3) this.note(hz(melody + 12), at + track.step, track.step * 1.4, 'sine', 0.05, this.music);
      if (melody !== null && this.layers > 5) this.note(hz(melody + 7), at, track.step * 2, 'sine', 0.04, this.music);
      if (drum !== null && this.layers > 2) this.note(90, at, 0.1, 'sine', 0.22, this.music, 0.6);
      this.position++;
      this.nextStep += track.step;
    }
  }

  private note(frequency: number, start: number, length: number, wave: Wave, volume: number, out: AudioNode, slide = 1) {
    if (volume <= 0) return;
    const oscillator = new OscillatorNode(this.context!, { type: wave, frequency });
    if (slide !== 1) oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, start + length);
    const gain = new GainNode(this.context!, { gain: 0 });
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + length + 0.05);
    oscillator.connect(gain).connect(out);
    oscillator.start(start);
    oscillator.stop(start + length + 0.06);
  }

  private noise(start: number, length: number) {
    const context = this.context!;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = new AudioBufferSourceNode(context, { buffer });
    const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: 1400 });
    source.connect(filter).connect(new GainNode(context, { gain: 0.18 })).connect(this.master!);
    source.start(start);
  }
}

export const audio = new Audio();
export const soundNames = Object.keys(sounds);
export const trackNames = Object.keys(tracks);

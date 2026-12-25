import type { Item } from "./village.ts";
import { publicAsset } from "./assets.ts";

// The first three pitches of each harmony are the bass and two inner voices.
// Each bar gives the harmony followed by eighth-note attacks in MIDI pitches.
// Zero and the unused end of a bar let the preceding notes ring out.
type Harmony = [number, number, number];
type Bar = [Harmony, ...number[]];
const C: Harmony = [48, 64, 67],
  G: Harmony = [43, 62, 71],
  Am: Harmony = [45, 60, 64],
  Em: Harmony = [40, 59, 67],
  F: Harmony = [41, 60, 69],
  Dm: Harmony = [50, 65, 69],
  Bb: Harmony = [46, 62, 65],
  C7: Harmony = [48, 64, 70],
  G7: Harmony = [43, 59, 65];

const waltz: Bar[] = [
  [C, 76, 0, 79, 81, 79],
  [Em, 71, 0, 74, 0, 76],
  [F, 77, 0, 81, 0, 84],
  [C, 79, 0, 0, 76, 74, 72],
  [Am, 69, 0, 72, 76, 79],
  [Dm, 77, 0, 76, 0, 74],
  [G, 71, 0, 74, 0, 79],
  [G7, 77, 0, 0, 0, 74, 75],
];
const skate: Bar[] = [
  [F, 77, 81, 84, 0, 0, 81, 79, 77],
  [Bb, 74, 0, 77, 0, 82, 0, 0, 81],
  [G, 79, 71, 74, 0, 0, 79, 81, 83],
  [C7, 84, 0, 0, 82, 81, 79],
  [F, 81, 84, 81, 0, 0, 79, 77],
  [Dm, 74, 77, 81, 0, 84, 0, 81],
  [G, 79, 0, 0, 77, 76, 74, 71],
  [C7, 72, 0, 0, 0, 0, 72, 74, 76],
];
const nocturne: Bar[] = [
  [Am, 76, 0, 0, 0, 72, 0, 71],
  [Em, 67],
  [F, 0, 0, 69, 0, 72, 0, 76],
  [C, 79],
  [Dm, 77, 0, 0, 76, 74],
  [Am, 72, 0, 0, 0, 69],
  [G, 0, 0, 71, 0, 74],
  [Em, 64],
];

// J. L. Pierpont, The One Horse Open Sleigh (Oliver Ditson, 1857).
// Public-domain tune in C, with the familiar later refrain. The player
// reads eighth-note attacks, including the pickups at the ends of bars.
const jingleBells: Bar[] = [
  [C, 67, 76, 74, 72, 67, 0, 0, 67],
  [C, 67, 76, 74, 72, 69, 0, 0, 69],
  [F, 69, 77, 76, 74, 71, 0, 0, 71],
  [G7, 79, 79, 77, 74, 76],
  [C, 67, 76, 74, 72, 67, 0, 0, 67],
  [C, 67, 76, 74, 72, 69, 0, 0, 69],
  [F, 69, 77, 76, 74, 79, 79, 79, 79],
  [G7, 81, 79, 77, 74, 72, 0, 79],
  [C, 76, 76, 76, 0, 76, 76, 76],
  [C, 76, 79, 72, 74, 76],
  [F, 77, 77, 77, 77, 77, 76, 76, 76],
  [G7, 76, 74, 74, 76, 74, 0, 79],
  [C, 76, 76, 76, 0, 76, 76, 76],
  [C, 76, 79, 72, 74, 76],
  [F, 77, 77, 77, 77, 77, 76, 76, 76],
  [C, 79, 79, 77, 74, 72],
];

type Track = {
  name: string;
  bpm: number;
  beats: number;
  bars: Bar[];
};

export const tracks: Track[] = [
  {
    name: "Lantern Waltz",
    bpm: 72,
    beats: 3,
    bars: [
      ...waltz,
      ...waltz.slice(0, 4),
      [F, 81, 0, 79, 0, 77],
      [Dm, 74, 76, 77, 0, 81],
      [G7, 79, 0, 77, 0, 74],
      [C, 72, 0, 0, 0, 67, 71],
      [Am, 72, 0, 76, 0, 81],
      [Em, 79, 0, 0, 0, 76, 74],
      [Dm, 74, 0, 77, 0, 81],
      [G, 83, 0, 0, 0, 79],
      [F, 84, 0, 0, 81, 79, 77],
      [C, 76, 0, 0, 0, 72],
      [Dm, 74, 0, 69, 0, 65],
      [G7, 67, 0, 71, 74, 77],
      ...waltz.slice(0, 4),
      [Am, 72, 0, 76, 79, 81],
      [F, 84, 0, 81, 0, 77],
      [G7, 79, 0, 74, 0, 71],
      [C, 72, 0, 0, 0, 67, 72],
    ],
  },
  {
    name: "Skating Day",
    bpm: 120,
    beats: 4,
    bars: [
      ...skate,
      ...skate.slice(0, 4),
      [F, 77, 0, 81, 84, 89, 0, 0, 88],
      [Bb, 86, 0, 0, 84, 82, 0, 77],
      [C7, 79, 82, 79, 0, 76, 0, 72],
      [F, 77, 0, 0, 0, 0, 72, 74, 76],
      [Dm, 77, 0, 0, 74, 69, 0, 74],
      [Am, 76, 0, 0, 72, 69, 0, 72],
      [Bb, 74, 77, 74, 0, 70, 0, 0, 74],
      [F, 72, 0, 0, 0, 69, 72, 77],
      [Dm, 81, 0, 0, 77, 74, 0, 0, 81],
      [G, 83, 0, 0, 79, 74, 0, 0, 83],
      [C, 84, 0, 79, 0, 76, 0, 79],
      [C7, 82, 0, 0, 0, 0, 82, 81, 79],
      ...skate,
      [Bb, 82, 0, 0, 81, 82, 84, 86],
      [F, 84, 0, 0, 81, 0, 77, 81],
      [G, 79, 0, 0, 77, 76, 74, 71],
      [C7, 72, 0, 0, 0, 0, 72, 74, 76],
      [F, 77, 81, 84, 0, 0, 81, 79, 77],
      [Bb, 74, 77, 82, 0, 0, 77, 74],
      [C7, 76, 79, 82, 0, 79, 0, 76],
      [F, 77, 0, 0, 0, 72],
    ],
  },
  {
    name: "Midnight Snow",
    bpm: 60,
    beats: 4,
    bars: [
      ...nocturne,
      [F, 0, 0, 72, 0, 76],
      [C, 79, 0, 0, 0, 76],
      [G, 74, 0, 0, 0, 71],
      [Am],
      [Dm, 69, 0, 0, 0, 65, 0, 67],
      [F, 69, 0, 0, 0, 72],
      [G, 71, 0, 0, 0, 74],
      [Em, 67],
      ...nocturne.slice(0, 4),
      [F, 81, 0, 0, 0, 76, 0, 72],
      [Dm, 74],
      [Em, 0, 0, 71, 0, 67],
      [Am, 69],
    ],
  },
  {
    name: "Jingle Bells",
    bpm: 104,
    beats: 4,
    bars: [...jingleBells, ...jingleBells],
  },
];

const samples = [
  "water",
  "shards",
  "chuckle",
  "release",
  "powder",
  "brass",
  "brush",
] as const;
type Sample = (typeof samples)[number];

export class VillageAudio {
  private effects = new Map<Sample, AudioBuffer>();
  track = 0;
  enabled = false;
  private music?: GainNode;
  private context?: AudioContext;
  private master?: GainNode;
  private timer?: number;
  private suspendTimer?: number;
  private noise?: AudioBuffer;
  private lastEffect = new Map<Item, number>();
  private step = 0;
  private next = 0;

  private init() {
    const ctx = (this.context = new AudioContext());
    const master = (this.master = ctx.createGain());
    master.gain.value = 0;
    master.connect(ctx.destination);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      data = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < data.length; i++) {
      previous = (previous + 0.055 * (Math.random() * 2 - 1)) / 1.055;
      data[i] = previous;
    }
    this.noise = buffer;
    // Fetch the short clips only after opting in. A missing file must not
    // block the music, mute control or other effects.
    for (const name of samples) {
      fetch(publicAsset(`sounds/${name}.mp3`))
        .then((response) => response.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((clip) => this.effects.set(name, clip))
        .catch(() => console.warn("Could not load sound", name));
    }
  }

  private note(
    midi: number,
    at: number,
    length: number,
    volume: number,
    harmonic = 1,
    output = this.master,
    attack = 0.009,
    bend = 0,
  ) {
    if (!this.context || !output) return;
    const ctx = this.context,
      osc = ctx.createOscillator(),
      amp = ctx.createGain();
    const hz = 440 * 2 ** ((midi - 69) / 12) * harmonic;
    osc.frequency.setValueAtTime(hz, at);
    if (bend)
      osc.frequency.exponentialRampToValueAtTime(
        hz * 2 ** (bend / 12),
        at + length * 0.6,
      );
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(volume, at + attack);
    // Two slopes leave a soft resonant tail after the initial transient.
    amp.gain.exponentialRampToValueAtTime(volume * 0.22, at + length * 0.45);
    amp.gain.exponentialRampToValueAtTime(0.00001, at + length);
    osc.connect(amp).connect(output);
    osc.start(at);
    osc.stop(at + length + 0.01);
    osc.onended = () => {
      osc.disconnect();
      amp.disconnect();
    };
  }

  private piano(n: number, at: number, volume: number, length: number) {
    this.note(n, at, length, volume, 1, this.music);
    this.note(n, at, length * 0.7, volume * 0.36, 2.002, this.music);
    this.note(n, at, length * 0.24, volume * 0.17, 3.009, this.music, 0.005);
  }
  private pluck(n: number, at: number, volume: number) {
    this.note(n, at, 0.52, volume, 1, this.music, 0.004);
    this.note(n, at, 0.25, volume * 0.44, 2, this.music, 0.003);
    this.note(n, at, 0.11, volume * 0.26, 4.01, this.music, 0.002);
  }
  private strings(chord: Harmony, at: number, duration: number) {
    for (const n of chord) {
      this.note(n, at, duration * 1.5, 0.013, 1, this.music, duration * 0.34);
      this.note(
        n,
        at,
        duration * 1.5,
        0.011,
        1.004,
        this.music,
        duration * 0.39,
      );
      this.note(n, at, duration * 1.4, 0.004, 2, this.music, duration * 0.3);
    }
  }
  private playStep() {
    const { bpm, beats, bars } = tracks[this.track];
    const bar = Math.floor(this.step / (beats * 2));
    const beat = this.step % (beats * 2);
    const [chord, ...melody] = bars[bar];
    const [bass, lo, hi] = chord;
    const n = melody[beat];
    const at = this.next;
    const duration = (60 * beats) / bpm;
    const accent = beat === 0 ? 1 : beat % 2 ? 0.71 : 0.88;
    if (this.track === 0) {
      if (n) this.piano(n, at, 0.08 * accent, 2.15);
      if (beat === 0) {
        this.piano(bass, at, 0.06, 2.4);
        this.strings(chord, at, duration);
      } else if (beat === 2 || beat === 4) {
        this.piano(lo, at, 0.028, 1.2);
        this.piano(hi, at + 0.025, 0.023, 1.2);
      }
    } else if (this.track === 1) {
      if (n) this.pluck(n, at, 0.095 * accent);
      if (beat === 0 || beat === 4)
        this.pluck(bass + (beat ? 7 : 0), at, 0.085);
      if (beat === 2 || beat === 6) {
        this.pluck(lo, at, 0.039);
        this.pluck(hi, at + 0.012, 0.033);
      }
      if (beat === 0 && bar % 4 === 2 && n) {
        this.note(n + 12, at, 1.1, 0.021, 1, this.music);
        this.note(n + 12, at, 0.62, 0.009, 2.72, this.music);
      }
    } else if (this.track === 3) {
      if (n) this.piano(n, at, 0.066 * accent, 1.06);
      if (beat === 0 || beat === 4) this.pluck(bass, at, 0.046);
      if (beat === 2 || beat === 6) this.pluck(beat === 2 ? lo : hi, at, 0.025);
      if (n && beat === 0 && (bar % 16 >= 8 || (bar >= 16 && bar % 2 === 0))) {
        this.note(n + 12, at, 1.1, 0.016, 1, this.music);
        this.note(n + 12, at, 0.62, 0.006, 2.72, this.music);
      }
    } else {
      if (n) this.piano(n, at, 0.054 * accent, 4.1);
      if (beat === 0) this.strings(chord, at, duration);
    }
    this.step = (this.step + 1) % (bars.length * beats * 2);
    this.next += 30 / bpm;
  }
  private clock() {
    if (!this.context || !this.enabled) return;
    this.next = Math.max(this.next, this.context.currentTime);
    while (this.next < this.context.currentTime + 0.22) this.playStep();
  }
  private startScore() {
    if (!this.context || !this.master || !this.enabled) return;
    // Fade any notes already queued on the previous score's bus.
    const t = this.context.currentTime;
    this.music?.gain.setTargetAtTime(0, t, 0.055);
    this.music = this.context.createGain();
    this.music.connect(this.master);
    this.next = t + 0.06;
    this.clock();
  }
  async setEnabled(value: boolean) {
    window.clearTimeout(this.suspendTimer);
    if (value && !this.context) this.init();
    const ctx = this.context;
    if (!ctx || !this.master) return;
    if (value) await ctx.resume();
    this.enabled = value;
    const gain = this.master.gain,
      t = ctx.currentTime;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(value ? 0.29 : 0, t, value ? 0.085 : 0.025);
    window.clearInterval(this.timer);
    if (value) {
      this.startScore();
      this.timer = window.setInterval(() => this.clock(), 90);
    } else
      this.suspendTimer = window.setTimeout(() => {
        if (!this.enabled) void ctx.suspend();
      }, 650);
  }
  private rustle(at: number, rate: number, volume: number, length: number) {
    const ctx = this.context!;
    const puff = ctx.createBufferSource(),
      amp = ctx.createGain();
    puff.buffer = this.noise!;
    puff.playbackRate.value = rate;
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(volume, at + length * 0.18);
    amp.gain.exponentialRampToValueAtTime(0.001, at + length);
    puff.connect(amp).connect(this.master!);
    puff.start(at, Math.random() * 0.5);
    puff.stop(at + length);
  }
  private sample(name: Sample, at: number, level: number, rate = 1) {
    const clip = this.effects.get(name);
    if (!clip || !this.context || !this.master) return;
    const source = this.context.createBufferSource();
    const amp = this.context.createGain();
    source.buffer = clip;
    source.playbackRate.value = rate;
    amp.gain.value = level;
    source.connect(amp).connect(this.master);
    source.start(at);
    source.onended = () => {
      source.disconnect();
      amp.disconnect();
    };
  }
  ring(item: Item) {
    if (item === "music") {
      this.track = (this.track + 1) % tracks.length;
      this.step = 0;
      this.startScore();
      return;
    }
    if (!this.enabled || !this.context) return;
    const at = this.context.currentTime;
    // Landings and releases are one-shot events from the animation clock.
    // Independent objects can land in the same frame.
    switch (item) {
      case "shatter":
        return this.sample("shards", at, 0.5, 0.95 + Math.random() * 0.09);
      case "bellImpact":
        return this.sample("powder", at, 0.42, 1.34);
      case "headImpact":
        return this.sample("powder", at, 0.49, 1.12);
      case "bodyImpact":
        return this.sample("powder", at, 0.64, 0.78);
      case "release":
        return this.sample("release", at, 0.65);
      case "chuckle":
        return this.sample(
          "chuckle",
          at + 0.22,
          0.64,
          0.94 + Math.random() * 0.1,
        );
      case "bell":
        return this.sample("brass", at, 0.56);
      case "fox":
        this.sample("brush", at, 0.49, 0.86);
        this.sample("brush", at + 0.21, 0.28, 0.68);
        return;
    }
    if (at - (this.lastEffect.get(item) ?? -1) < 0.085) return;
    this.lastEffect.set(item, at);
    switch (item) {
      case "sleigh":
        return; // The flight itself emits one bell when the lead deer emerges.
      case "dive":
        return this.sample("water", at, 0.53, 0.9);
      case "surface":
        return this.sample("water", at, 0.18, 1.23);
      case "paper":
      case "gift":
        this.rustle(at, 2.3, 0.43, 0.26);
        this.rustle(at + 0.085, 3.6, 0.35, 0.18);
        this.rustle(at + 0.18, 1.7, 0.26, 0.27);
        if (item === "gift")
          this.note(65, at + 0.14, 0.15, 0.115, 1, this.master, 0.006, 12);
        return;
      case "cup":
        this.note(91, at, 0.48, 0.066);
        this.note(91, at, 0.24, 0.027, 2.29);
        this.note(91, at, 0.13, 0.012, 3.57);
        return;
      case "penguin":
        for (const h of [1, 2, 3]) {
          this.note(74, at, 0.145, 0.075 / h, h, this.master, 0.025, 7);
          this.note(81, at + 0.125, 0.24, 0.081 / h, h, this.master, 0.02, -5);
        }
        return;
      case "chimney":
      case "pine":
        this.rustle(
          at,
          item === "pine" ? 2.5 : 0.8 + Math.random() * 0.42,
          0.82,
          0.7,
        );
        return;
    }
    const motif = {
      tree: [84, 88, 91, 96],
      cottage: [76, 79],
      snowman: [67, 74, 83],
      lake: [91, 96, 100, 103, 108],
      lamp: [79, 91],
    }[item];
    const pitch = (Math.random() - 0.5) * 0.65;
    const quick = item === "lamp";
    motif.forEach((n, i) =>
      this.note(
        n + pitch,
        at + i * (quick ? 0.04 : 0.115),
        quick ? 0.28 : 1.38,
        0.115,
      ),
    );
  }
}

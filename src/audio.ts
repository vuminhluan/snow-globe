import type { Item } from "./village.ts";

export const tracks = [
  {
    name: "Lantern Waltz",
    beat: 0.59,
    bass: [48, 45, 53, 55],
    tune: [
      76, 79, 83, 0, 81, 79, 74, 0, 72, 76, 79, 0, 78, 74, 71, 0, 76, 79, 84,
      83, 81, 0, 79, 76, 74, 78, 81, 0, 79, 0, 0, 0,
    ],
  },
  {
    name: "Skating Day",
    beat: 0.32,
    bass: [53, 58, 55, 48],
    tune: [
      77, 81, 84, 0, 84, 81, 77, 81, 82, 86, 89, 0, 86, 82, 77, 0, 79, 82, 86,
      0, 86, 84, 82, 79, 76, 79, 84, 88, 86, 84, 0, 0,
    ],
  },
  {
    name: "Midnight Snow",
    beat: 0.81,
    bass: [45, 41, 48, 43],
    tune: [
      69, 0, 76, 0, 72, 0, 71, 69, 65, 0, 69, 0, 72, 0, 76, 0, 79, 0, 76, 0, 72,
      0, 67, 0, 71, 0, 74, 0, 67, 0, 0, 0,
    ],
  },
];

export class VillageAudio {
  track = 0;
  private resumeAt = 0;
  private music?: GainNode;
  private context?: AudioContext;
  private master?: GainNode;
  private timer?: number;
  private suspendTimer?: number;
  private noise?: AudioBuffer;
  private lastEffect = -1;
  private step = 0;
  private next = 0;
  enabled = false;
  private init() {
    const ctx = (this.context = new AudioContext());
    const master = (this.master = ctx.createGain());
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.music = ctx.createGain();
    this.music.connect(master);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      data = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < data.length; i++) {
      previous = (previous + 0.055 * (Math.random() * 2 - 1)) / 1.055;
      data[i] = previous;
    }
    this.noise = buffer;
  }
  private note(
    midi: number,
    at: number,
    length: number,
    volume: number,
    harmonic = 1,
    output = this.master,
  ) {
    if (!this.context || !output) return;
    const ctx = this.context,
      osc = ctx.createOscillator(),
      amp = ctx.createGain();
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12) * harmonic;
    amp.gain.setValueAtTime(0.00001, at);
    amp.gain.exponentialRampToValueAtTime(volume, at + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.00001, at + length);
    osc.connect(amp).connect(output);
    osc.start(at);
    osc.stop(at + length + 0.03);
    osc.onended = () => {
      osc.disconnect();
      amp.disconnect();
    };
  }
  private clock() {
    if (!this.context || !this.enabled) return;
    const { tune, bass, beat } = tracks[this.track];
    if (this.context.currentTime < this.resumeAt) return;
    this.next = Math.max(this.next, this.context.currentTime);
    while (this.next < this.context.currentTime + 0.19) {
      const n = tune[this.step % tune.length];
      if (n) {
        this.note(n, this.next, beat * 3.1, 0.095, 1, this.music);
        this.note(n, this.next, beat, 0.026, 2.003, this.music);
      }
      if (this.step % 8 === 0)
        this.note(
          bass[Math.floor(this.step / 8) % 4],
          this.next,
          beat * 6,
          0.038,
          1,
          this.music,
        );
      this.step++;
      this.next += beat;
    }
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
    gain.setTargetAtTime(value ? 0.29 : 0, t, 0.12);
    window.clearInterval(this.timer);
    if (value) {
      this.next = t + 0.06;
      this.clock();
      this.timer = window.setInterval(() => this.clock(), 100);
    } else
      this.suspendTimer = window.setTimeout(() => {
        if (!this.enabled) void ctx.suspend();
      }, 650);
  }
  ring(item: Item) {
    if (item === "music") {
      this.track = (this.track + 1) % tracks.length;
      this.step = 0;
      this.next = this.context?.currentTime ?? 0;
      this.clock();
      return;
    }
    if (!this.enabled || !this.context) return;
    const ctx = this.context,
      at = ctx.currentTime;
    if (item === "sleigh") {
      const gain = this.music!.gain;
      this.resumeAt = at + 10.9;
      gain.cancelScheduledValues(at);
      gain.setTargetAtTime(0, at, 0.15);
      gain.setTargetAtTime(1, this.resumeAt, 0.18);
      for (let i = 0; i < 16; i++) {
        const t = at + (i < 8 ? 0 : 8.9) + (i % 8) * 0.18;
        for (const partial of [1, 1.47, 2.66])
          this.note(i % 2 ? 92 : 96, t, 0.53, 0.038, partial);
      }
      [
        76, 79, 84, 84, 83, 79, 81, 0, 77, 81, 86, 86, 84, 83, 79, 0, 76, 79,
        84, 88, 86, 83, 84,
      ].forEach((n, i) => {
        if (n) this.note(n, at + 1.45 + i * 0.33, 1.27, 0.115);
      });
      return;
    }
    if (at - this.lastEffect < 0.1) return;
    this.lastEffect = at;
    if (item === "chimney" || item === "pine") {
      const puff = ctx.createBufferSource(),
        amp = ctx.createGain();
      puff.buffer = this.noise!;
      puff.playbackRate.value =
        item === "pine" ? 2.5 : 0.8 + Math.random() * 0.42;
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(0.82, at + 0.065);
      amp.gain.exponentialRampToValueAtTime(0.001, at + 0.7);
      puff.connect(amp).connect(this.master!);
      puff.start(at);
      puff.stop(at + 0.71);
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

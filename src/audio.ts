import type { Item } from "./village";

export class VillageAudio {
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
  ) {
    if (!this.context || !this.master) return;
    const ctx = this.context,
      osc = ctx.createOscillator(),
      amp = ctx.createGain();
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12) * harmonic;
    amp.gain.setValueAtTime(0.00001, at);
    amp.gain.exponentialRampToValueAtTime(volume, at + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.00001, at + length);
    osc.connect(amp).connect(this.master);
    osc.start(at);
    osc.stop(at + length + 0.03);
    osc.onended = () => {
      osc.disconnect();
      amp.disconnect();
    };
  }
  private clock() {
    if (!this.context || !this.enabled) return;
    const tune = [
      76, 79, 83, 0, 81, 79, 74, 0, 72, 76, 79, 0, 78, 74, 71, 0, 76, 79, 84,
      83, 81, 0, 79, 76, 74, 78, 81, 0, 79, 0, 0, 0,
    ];
    this.next = Math.max(this.next, this.context.currentTime);
    while (this.next < this.context.currentTime + 0.19) {
      const n = tune[this.step % tune.length];
      if (n) {
        this.note(n, this.next, 1.85, 0.095);
        this.note(n, this.next, 0.68, 0.026, 2.003);
      }
      if (this.step % 8 === 0)
        this.note(
          [48, 45, 53, 55][Math.floor(this.step / 8) % 4],
          this.next,
          3.6,
          0.038,
        );
      this.step++;
      this.next += 0.59;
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
    if (!this.enabled || !this.context) return;
    const ctx = this.context,
      at = ctx.currentTime;
    if (at - this.lastEffect < 0.1) return;
    this.lastEffect = at;
    if (item === "chimney") {
      const puff = ctx.createBufferSource(),
        amp = ctx.createGain();
      puff.buffer = this.noise!;
      puff.playbackRate.value = 0.8 + Math.random() * 0.42;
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

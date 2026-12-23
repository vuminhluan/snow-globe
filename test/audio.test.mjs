import test from "node:test";
import assert from "node:assert/strict";
import { VillageAudio, tracks } from "../src/audio.ts";

test("the sleigh interrupts the selected score and resumes it on the next note", async () => {
  let clock;
  const starts = [];
  const noop = () => {};
  const node = () => ({ connect: (next) => next, disconnect: noop });
  const context = {
    sampleRate: 100,
    currentTime: 0,
    resume: noop,
    createBuffer: () => ({ getChannelData: () => new Float32Array(300) }),
    createGain: () => ({
      ...node(),
      gain: {
        setTargetAtTime: noop,
        cancelScheduledValues: noop,
        setValueAtTime: noop,
        exponentialRampToValueAtTime: noop,
      },
    }),
    createOscillator: () => ({
      ...node(),
      frequency: {},
      start(t) {
        starts.push([t, this.frequency.value]);
      },
      stop: noop,
    }),
  };
  globalThis.AudioContext = class {
    constructor() {
      return context;
    }
  };
  globalThis.window = {
    clearTimeout: noop,
    clearInterval: noop,
    setInterval: (fn) => (clock = fn),
  };
  const audio = new VillageAudio();
  await audio.setEnabled(true);
  audio.ring("music");
  assert.equal(audio.track, 1);
  context.currentTime = 0.2;
  const before = starts.length;
  audio.ring("sleigh");
  const scheduled = starts.length;
  assert.ok(scheduled > before + 20);
  context.currentTime = 8;
  clock();
  assert.equal(starts.length, scheduled);
  context.currentTime = 11.3;
  clock();
  assert.equal(audio.track, 1);
  assert.equal(
    starts[scheduled][1],
    440 * 2 ** ((tracks[1].tune[1] - 69) / 12),
  );
});

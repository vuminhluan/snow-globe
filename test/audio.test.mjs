import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { VillageAudio, tracks } from "../src/audio.ts";

function player() {
  let clock, suspend;
  const starts = [],
    fades = [];
  const noop = () => {};
  const node = () => ({ connect: (next) => next, disconnect: noop });
  function source(type) {
    const event = { type };
    return {
      ...node(),
      playbackRate: {},
      frequency: {
        setValueAtTime: (hz) => (event.hz = hz),
        exponentialRampToValueAtTime: (hz) => (event.bend = hz),
      },
      start(at) {
        event.at = at;
        if (this.buffer?.path) {
          event.path = this.buffer.path;
          event.rate = this.playbackRate.value;
        }
        starts.push(event);
      },
      stop(end) {
        event.end = end;
      },
    };
  }
  const context = {
    sampleRate: 100,
    currentTime: 0,
    resume() {
      this.state = "running";
    },
    suspend() {
      this.state = "suspended";
    },
    createBuffer: () => ({ getChannelData: () => new Float32Array(300) }),
    decodeAudioData: async (path) => ({ path }),
    createGain: () => ({
      ...node(),
      gain: {
        setTargetAtTime: (value) => fades.push(value),
        cancelScheduledValues: noop,
        setValueAtTime: noop,
        linearRampToValueAtTime: noop,
        exponentialRampToValueAtTime: noop,
      },
    }),
    createOscillator: () => source("tone"),
    createBufferSource: () => source("noise"),
  };
  globalThis.AudioContext = class {
    constructor() {
      return context;
    }
  };
  globalThis.fetch = async (path) => ({
    arrayBuffer: async () => path,
  });
  globalThis.window = {
    clearTimeout: () => (suspend = undefined),
    clearInterval: () => (clock = undefined),
    setInterval: (fn) => (clock = fn),
    setTimeout: (fn) => (suspend = fn),
  };
  return {
    audio: new VillageAudio(),
    starts,
    fades,
    context,
    tick(t) {
      context.currentTime = t;
      clock?.();
    },
    sleep() {
      suspend?.();
    },
  };
}

test("sound starts muted, the music box cycles even when muted, and mute stops scheduling", async () => {
  const { audio, starts, fades, tick, sleep, context } = player();
  assert.equal(audio.enabled, false);
  assert.equal(audio.track, 0);
  for (const effect of ["sleigh", "paper", "gift", "cup", "penguin"])
    audio.ring(effect);
  audio.ring("music");
  assert.equal(audio.track, 1);
  assert.equal(starts.length, 0);
  await audio.setEnabled(true);
  for (const next of [2, 3, 0, 1]) {
    const before = starts.length;
    audio.ring("music");
    assert.equal(audio.track, next);
    assert.equal(fades.at(-1), 0);
    assert.ok(starts.length > before);
  }
  await audio.setEnabled(false);
  const before = starts.length;
  sleep();
  assert.equal(context.state, "suspended");
  tick(2);
  audio.ring("bell");
  assert.equal(starts.length, before);
  await audio.setEnabled(true);
  assert.equal(audio.track, 1);
  assert.equal(context.state, "running");
  assert.ok(starts.length > before);
});

test("all four scores play through the loop boundary at their own tempos", async () => {
  assert.deepEqual(
    tracks.map((t) => t.name),
    ["Lantern Waltz", "Skating Day", "Midnight Snow", "Jingle Bells"],
  );
  for (const [index, track] of tracks.entries()) {
    const { bpm, bars, beats } = track;
    const duration = (60 * bars.length * beats) / bpm;
    assert.ok(duration >= 60 && duration <= 120);
    for (const bar of bars) assert.ok(bar.length <= 1 + 2 * beats);
    const { audio, tick, starts } = player();
    for (let i = 0; i < index; i++) audio.ring("music");
    await audio.setEnabled(true);
    const opening = starts.map((event) => event.hz);
    assert.ok(opening.length > 0);
    for (let i = 1; i <= duration * 10; i++) tick(i / 10);
    const reprise = starts.filter((event) => event.at >= duration);
    assert.deepEqual(
      reprise.map((event) => event.hz),
      opening,
    );
    assert.ok(Math.abs(reprise[0].at - starts[0].at - duration) < 1e-6);
    assert.ok(starts.every((event) => event.hz > 0 && event.end > event.at));
  }
});

test("a brief sleigh cue leaves the ongoing score and its timing intact", async () => {
  const { audio, tick, starts, fades } = player();
  await audio.setEnabled(true);
  await new Promise(setImmediate);
  tick(0.1);
  const before = starts.length;
  audio.ring("bell");
  const cue = starts.slice(before);
  assert.deepEqual(
    cue.map((e) => e.path),
    ["/sounds/brass.mp3"],
  );
  const after = starts.length;
  tick(0.4);
  tick(0.8);
  assert.ok(starts.length > after);
  assert.ok(Math.abs(starts[after].at - (0.06 + 60 / tracks[0].bpm)) < 1e-6);
  assert.equal(fades.length, 1);
  assert.equal(audio.track, 0);
});

test("paper, lid, cup and penguin sounds are distinct and short", async () => {
  const { audio, starts } = player();
  await audio.setEnabled(true);
  function effect(item) {
    const before = starts.length;
    audio.ring(item);
    const events = starts.slice(before);
    assert.ok(events.length && events.every((event) => event.end < 0.6));
    return events;
  }
  assert.ok(effect("paper").every((e) => e.type === "noise"));
  const box = effect("gift");
  assert.ok(box.some((e) => e.type === "noise") && box.some((e) => e.hz));
  assert.ok(effect("cup").every((e) => e.hz && !e.bend));
  assert.ok(effect("penguin").some((e) => e.bend));
});

test("animation cues share the mute setting and simultaneous impacts are not dropped", async () => {
  const { audio, starts } = player();
  const cues = [
    "shatter",
    "shatter",
    "headImpact",
    "bodyImpact",
    "release",
    "chuckle",
    "bell",
    "fox",
    "dive",
    "surface",
  ];
  for (const cue of cues) audio.ring(cue);
  assert.equal(starts.length, 0);
  await audio.setEnabled(true);
  await new Promise(setImmediate);
  const first = starts.length;
  for (const cue of cues) audio.ring(cue);
  const clips = starts.slice(first);
  assert.deepEqual(
    clips.map((c) => c.path),
    [
      "shards",
      "shards",
      "powder",
      "powder",
      "release",
      "chuckle",
      "brass",
      "brush",
      "brush",
      "water",
      "water",
    ].map((name) => "/sounds/" + name + ".mp3"),
  );
  for (const { path } of clips)
    assert.ok(existsSync(new URL("../public" + path, import.meta.url)), path);
  assert.ok(clips[2].rate > clips[3].rate);
  assert.ok(clips[5].at > clips[4].at);
  await audio.setEnabled(false);
  const end = starts.length;
  for (const cue of cues) audio.ring(cue);
  assert.equal(starts.length, end);
});

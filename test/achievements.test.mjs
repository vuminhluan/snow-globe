import test from "node:test";
import assert from "node:assert/strict";
import { Achievements, awards } from "../src/achievements.ts";
import { VillageAudio, tracks } from "../src/audio.ts";
import {
  drawKeepsake,
  shareImage,
  saveImage,
  filename,
} from "../src/keepsake.ts";

test("muted visits earn each discovery once and reload starts empty", () => {
  const events = [];
  const visit = new Achievements((id) => events.push(id));
  const audio = new VillageAudio();
  for (let i = 0; i < tracks.length * 2; i++) {
    audio.ring("music");
    visit.selected(tracks[audio.track].name);
    if (i < 2) assert.deepEqual(events, []);
  }
  assert.equal(audio.enabled, false);
  assert.deepEqual(events, ["melody"]);
  for (const id of [2, 1, 1, 2]) visit.fell("cups", id);
  assert.deepEqual(events, ["melody"]);
  visit.fell("cups", 0);
  visit.starRevealed();
  visit.starRevealed();
  assert.deepEqual(events, ["melody", "cups", "star"]);
  assert.deepEqual(visit.unlocked, events);
  assert.deepEqual(new Achievements().unlocked, []);
});

test("the share drawing contains only the earned titles and descriptions", () => {
  globalThis.Path2D = class {
    ellipse() {}
    arc() {}
  };
  const lines = [];
  const gradient = () => ({ addColorStop() {} });
  const ctx = new Proxy(
    {
      canvas: {},
      createLinearGradient: gradient,
      createRadialGradient: gradient,
      fillText: (line) => lines.push(line),
    },
    { get: (target, k) => target[k] ?? (() => {}) },
  );
  for (const ids of [
    ["lamps"],
    ["star", "jolly", "melody"],
    Object.keys(awards),
  ]) {
    lines.length = 0;
    drawKeepsake(ctx, ids);
    assert.ok(lines.includes("Snowbound Village"));
    for (const [id, words] of Object.entries(awards)) {
      for (const word of words)
        assert.equal(lines.includes(word), ids.includes(id));
    }
  }
});

const png = new Blob(["sample"], { type: "image/png" });
test("clipboard confirms a successful PNG write and handles denial", async () => {
  globalThis.ClipboardItem = class {
    constructor(items) {
      this.items = items;
    }
  };
  let written;
  navigator.clipboard = {
    write: async (items) => {
      written = items;
    },
  };
  assert.match(await shareImage(png, false), /copied/);
  assert.ok(written[0].items["image/png"] === png);
  navigator.clipboard.write = async () => {
    throw new DOMException("Denied", "NotAllowedError");
  };
  assert.match(await shareImage(png, false), /Save image/);
  delete navigator.clipboard;
  assert.match(await shareImage(png, false), /Save image/);
});

test("mobile shares a PNG file when supported and leaves saving available", async () => {
  assert.match(await shareImage(png, true), /Save image/);
  let shared;
  navigator.share = async (data) => {
    shared = data;
  };
  navigator.canShare = () => false;
  assert.match(await shareImage(png, true), /Save image/);
  assert.equal(shared, undefined);
  navigator.canShare = () => true;
  assert.equal(await shareImage(png, true), "");
  assert.equal(shared.files.length, 1);
  assert.equal(shared.files[0].name, filename);
  assert.equal(shared.files[0].type, "image/png");
  assert.equal(await shared.files[0].text(), await png.text());
  navigator.share = async () => {
    throw new DOMException("Cancelled", "AbortError");
  };
  assert.equal(await shareImage(png, true), "");
  navigator.share = async () => {
    throw new DOMException("Denied", "NotAllowedError");
  };
  assert.match(await shareImage(png, true), /Save image/);
  let clicked = false;
  const link = {
    click() {
      clicked = true;
    },
    remove() {},
  };
  globalThis.document = { createElement: () => link, body: { append() {} } };
  globalThis.window = { setTimeout: (fn) => fn() };
  saveImage(png);
  assert.ok(clicked);
  assert.equal(link.download, filename);
  assert.match(link.href, /^blob:/);
});

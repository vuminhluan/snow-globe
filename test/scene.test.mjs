import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { CameraRig } from "../src/camera.ts";
import { controls } from "../src/controls.ts";
import { makeVillage } from "../src/village.ts";
import { cardAnchors } from "../src/layout.ts";
import { detailLevels } from "../src/model.ts";
import { VillageAudio } from "../src/audio.ts";

// Keep real geometry, bounds, LOD and raycasting. Skip rasterization in Node.
const noop = () => {};
globalThis.Path2D = class {};
const drawing = new Proxy(
  { createRadialGradient: () => ({ addColorStop: noop }) },
  { get: (ctx, key) => ctx[key] ?? noop },
);
const lenses = { tree: { style: {} }, lake: { style: {} } };
globalThis.document = {
  createElement: () => ({ getContext: () => drawing }),
  getElementById: (id) => lenses[id],
};
const scene = new T.Scene();
const sounds = [];
const model = makeVillage(scene, (item) => sounds.push(item));
const detail = detailLevels(scene);
const targets = [];
scene.traverse((o) => {
  if (o.userData.action) targets.push(o);
});
const byKind = (kind) => targets.filter((o) => o.userData.action.kind === kind);
function setup(width, height, touch) {
  const rig = new CameraRig(touch);
  rig.camera.aspect = width / height;
  const canvas = {
    clientWidth: width,
    clientHeight: height,
    addEventListener: noop,
    setPointerCapture: noop,
    getBoundingClientRect: () => ({ width, height, left: 0, top: 0 }),
  };
  const events = [];
  const markers = controls(
    canvas,
    rig,
    scene,
    (k) => events.push(k),
    (v) => events.push(v),
    (i) => events.push("note" + i),
  );
  function frame() {
    rig.update(1);
    detail(rig.camera, 15);
    model.horizon(rig.camera.position.y);
    model.update(
      0,
      0,
      rig.fixed,
      rig.mode === "inside" && rig.stop === "cafe",
      rig.mode === "village",
    );
    scene.updateMatrixWorld();
    markers();
  }
  function project(target, local) {
    const pos = target
      .localToWorld(new T.Vector3(...local))
      .project(rig.camera);
    assert.ok(
      Math.abs(pos.x) < 1 && Math.abs(pos.y) < 1 && pos.z < 1,
      JSON.stringify(pos),
    );
    return {
      clientX: ((1 + pos.x) * width) / 2,
      clientY: ((1 - pos.y) * height) / 2,
      pointerId: 1,
      pointerType: touch ? "touch" : "mouse",
      button: 0,
    };
  }
  function tap(target, local = [0, 0, 0], dx = 0, drag = 0) {
    const event = project(target, local);
    event.clientX += dx;
    canvas.onpointerdown(event);
    event.clientX += drag;
    if (drag) canvas.onpointermove(event);
    canvas.onpointerup(event);
    return events.pop();
  }
  rig.go("village");
  frame();
  return { tap, rig, frame, project };
}
for (const [w, h, touch] of [
  [1280, 800, false],
  [390, 844, true],
  [320, 568, true],
  [844, 390, true],
]) {
  test(
    w + "×" + h + " keeps both lenses clear of the facing card and each other",
    () => {
      const { rig, project, frame } = setup(w, h, touch);
      for (const [i, { angle }] of cardAnchors.entries()) {
        rig.rotate((rig.camera.rotation.y - angle) / 0.004, 0);
        frame();
        const { clientX, clientY } = project(byKind("card")[i], [0, 0, 0]);
        const [a, b] = Object.values(lenses).map((l) =>
          l.style.transform.match(/-?\d+(?=px)/g).map(Number),
        );
        assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 54);
        for (const [x, y] of [a, b])
          assert.ok(
            Math.max(Math.abs(x - clientX), Math.abs(y - clientY)) > 30,
          );
      }
    },
  );
  test(
    w +
      "×" +
      h +
      " selects all three cards twice and the swaying card at the tree",
    () => {
      const { rig, tap, frame } = setup(w, h, touch);
      for (const [index, card] of byKind("card").entries()) {
        const { angle } = cardAnchors[index];
        rig.rotate((rig.camera.rotation.y - angle) / 0.004, 0);
        frame();
        assert.equal(tap(card, [0, 0, 0], touch ? 14 : 0), index);
        rig.go("inside", index);
        frame();
        assert.equal(tap(card), "note" + index);
        rig.go("village");
        frame();
      }
      rig.go("inside", "tree");
      frame();
      assert.equal(tap(byKind("card")[0]), "note0");
    },
  );
  test(w + "×" + h + " finds the café window and music box", () => {
    const { rig, tap, frame } = setup(w, h, touch);
    assert.equal(tap(byKind("cafe")[0]), "cafe");
    rig.go("inside", "cafe");
    frame();
    assert.equal(tap(byKind("music")[0]), "music");
  });
  test(
    w + "×" + h + " snowman drag preserves clothes and camera, tap reacts",
    () => {
      const { tap, frame, rig } = setup(w, h, touch);
      const friend = byKind("snowman")[0];
      const before = rig.camera.matrixWorld.clone(),
        yaw = friend.rotation.y;
      const clothes = friend.children.map((o) => o.visible);
      assert.equal(tap(friend, [0, 0.92, 0], 0, 55), undefined);
      frame();
      assert.notEqual(friend.rotation.y, yaw);
      assert.deepEqual(
        friend.children.map((o) => o.visible),
        clothes,
      );
      assert.deepEqual(rig.camera.matrixWorld, before);
      assert.equal(tap(friend, [0, 0.92, 0], 0, 2), "snowman");
    },
  );
}
test("shaking a lakeside pine sheds clumps and restores its snow", () => {
  const { tap } = setup(390, 844, true);
  const tree = byKind("pine").find((o) => o.position.z === 11.85);
  assert.equal(tap(tree, [0, 0.6, 0]), "pine");
  model.update(0.5, 0.5, false, false);
  assert.ok(tree.children[1].scale.x < 1);
  assert.ok(tree.children.slice(2).some((o) => o.visible));
  model.update(8, 7.5, false, false);
  assert.equal(tree.children[1].scale.x, 1);
  assert.ok(tree.children.slice(2).every((o) => !o.visible));
});
test("the flyby cues once and the music box cycles even while muted", () => {
  const music = new VillageAudio();
  for (const n of [1, 2, 0, 1]) {
    music.ring("music");
    assert.equal(music.track, n);
  }
  for (let i = 0; i < 180; i++) model.update(i / 6, 1 / 6, false, false);
  assert.deepEqual(sounds, ["sleigh"]);
});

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
    addEventListener(name, fn) {
      this[name] = fn;
    },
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
    model.update(0, 0, rig.fixed, rig.mode === "inside" && rig.stop === "cafe");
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
  return { tap, rig, frame, project, canvas };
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
      " selects all six cards twice and the swaying card at the tree",
    () => {
      const { rig, tap, frame } = setup(w, h, touch);
      assert.equal(byKind("card").length, 6);
      for (const [index, card] of byKind("card").entries()) {
        const { angle } = cardAnchors[index];
        rig.rotate((rig.camera.rotation.y - angle) / 0.004, 0);
        frame();
        assert.equal(tap(card, [0, 0, 0], touch ? 14 : 0), index);
        if (touch) assert.equal(tap(card, [0, 0, 0], -14), index);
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
  test(w + "×" + h + " can reach each surprise beneath the tree", () => {
    const { rig, frame, tap, project } = setup(w, h, touch);
    rig.go("inside", "tree");
    frame();
    assert.equal(byKind("gift").length, 3);
    for (const target of byKind("gift")) {
      const center = [0, 0.51, 0];
      const { clientX, clientY } = project(target, center);
      assert.ok(clientX >= 18 && clientX < w - 18 && clientY < h - 60);
      assert.equal(tap(target, center), "gift");
    }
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
  for (let i = 0; i < 132; i++) model.update(i / 6, 1 / 6, false, false);
  const [team] = byKind("sleigh");
  const parcels = scene.children.slice(
    scene.children.indexOf(team) + 2,
    scene.children.indexOf(team) + 5,
  );
  assert.ok(team.visible);
  const { tap } = setup(390, 844, true);
  tap(team, [0, 0.82, 0], 12);
  for (let i = 0; i < 18; i++) {
    model.update(0, 0.1, false, false);
    if (i === 5) assert.ok(parcels.every((g) => g.visible));
    for (const gift of parcels)
      if (gift.visible) assert.ok(gift.position.y > 8);
  }
  assert.ok(parcels.every((g) => !g.visible));
  model.update(0, 15, false, false);
  assert.ok(!team.visible);
  assert.deepEqual(sounds, ["sleigh"]);
});

test("held mouse ignores wheel, release zooms and two fingers pinch in both overviews", () => {
  for (const mode of ["globe", "village"]) {
    const { rig, frame, canvas } = setup(1280, 800, false);
    if (mode === "globe") {
      rig.go(mode);
      frame();
    }
    const event = {
      pointerId: 1,
      clientX: 100,
      clientY: 100,
      button: 0,
      pointerType: "mouse",
    };
    const center = new T.Vector3(0, mode === "globe" ? 10 : 2, 0);
    const distance = () => rig.camera.position.distanceTo(center);
    const wheel = () => canvas.wheel({ deltaY: -100, preventDefault: noop });
    const d = distance();
    canvas.onpointerdown(event);
    wheel();
    canvas.onpointermove({ ...event, clientX: 175, clientY: 20 });
    wheel();
    frame();
    assert.ok(Math.abs(distance() - d) < 1e-8);
    canvas.onpointerup(event);
    wheel();
    frame();
    assert.ok(distance() < d);
    const zoom = distance();
    event.pointerType = "touch";
    const right = { ...event, pointerId: 2, clientX: 190 };
    canvas.onpointerdown(event);
    canvas.onpointerdown(right);
    canvas.onpointermove({ ...right, clientX: 240 });
    canvas.onpointerup(right);
    canvas.onpointerup(event);
    frame();
    assert.ok(distance() < zoom);
  }
});

test("both cups wobble independently, dropped cups stay gone until a fresh visit", () => {
  const { tap, rig, frame } = setup(390, 844, true);
  rig.go("inside", "cafe");
  frame();
  const [left, right] = byKind("cup");
  for (const cup of [left, right, left, left]) {
    assert.equal(tap(cup, [0, 0, 0], 15), "cup");
    model.update(0, 0.08, false, true);
    frame();
    assert.notEqual(cup.rotation.z, 0);
  }
  rig.go("village");
  frame();
  model.update(0, 1, false, false);
  rig.go("inside", "cafe");
  frame();
  assert.equal(left.visible, false);
  assert.equal(right.visible, true);
  assert.equal(tap(right), "cup");
  const fresh = new T.Scene();
  makeVillage(fresh, noop);
  let count = 0;
  fresh.traverse((o) => {
    if (o.userData.action?.kind === "cup" && o.visible) count++;
  });
  assert.equal(count, 2);
});

test("snowman burst after rotation slides the head, drops the hat last and restores yaw", () => {
  const { tap, frame } = setup(390, 844, true);
  const friend = byKind("snowman")[1];
  const hit = [0, 0.88, 0];
  for (let i = 0; i < 5; i++) tap(friend, hit, 0, 14);
  frame();
  const yaw = friend.rotation.y;
  const bubble = friend.children.find((o) => o.isSprite);
  assert.equal(bubble.visible, false);
  for (let i = 0; i < 3; i++) assert.equal(tap(friend, hit), "snowman");
  frame();
  assert.equal(bubble.visible, true);
  for (let i = 0; i < 2; i++) assert.equal(tap(friend, hit), "snowman");
  const head = friend.children.find((o) => o.position.y === 1.28);
  const cap = friend.children.find((o) => o.position.y === 1.5 && o.visible);
  model.update(0, 0.77, false, false);
  assert.ok(head.position.y < 0.4 && head.position.x > 0.5);
  assert.equal(cap.position.y, 1.5);
  model.update(0, 0.86, false, false);
  assert.ok(cap.position.y < 0.3);
  model.update(0, 2, false, false);
  assert.equal(head.position.y, 1.28);
  assert.equal(cap.position.y, 1.5);
  assert.equal(friend.rotation.y, yaw);
});

test("a single shore penguin is reachable, calls once and dives", () => {
  const [bird] = byKind("penguin");
  assert.equal(byKind("penguin").length, 1);
  for (let i = 0; i < 200 && bird.visible; i++)
    model.update(0, 0.1, false, false);
  for (let i = 0; i < 360 && !bird.visible; i++)
    model.update(0, 0.1, false, false);
  model.update(0, 1.7, false, false);
  assert.ok(bird.visible);
  sounds.length = 0;
  for (const [w, h, m] of [
    [1280, 800, false],
    [390, 844, true],
  ]) {
    const { tap, rig, frame } = setup(w, h, m);
    rig.go("inside", "lake");
    frame();
    tap(bird, [0, 0.57, 0], m ? 14 : 0);
    assert.deepEqual(sounds, ["penguin"]);
  }
  model.update(0, 1.5, false, false);
  assert.equal(bird.visible, false);
});

test("the wooden bird, star and dancing biscuit rise and tuck back into the boxes", () => {
  const [star, first, cookie] = byKind("gift");
  const last = scene.children[scene.children.indexOf(first) + 2];
  for (const box of [star, first, cookie]) box.userData.action.activate();
  model.update(0, 0.31, false, false);
  assert.ok(first.rotation.z < -0.1);
  assert.equal(last.children[2].visible, false);
  model.update(0, 1.2, false, false);
  for (const box of [star, last, cookie]) {
    assert.equal(box.children[2].visible, true);
    assert.ok(box.children[1].rotation.x < -1);
  }
  model.update(0, 3.15, false, false);
  for (const box of [star, last, cookie]) {
    assert.equal(box.children[2].visible, false);
    assert.equal(Math.abs(box.children[1].rotation.x), 0);
  }
});

test("smoke shares one batch and an extra puff only affects the tapped chimney", () => {
  const smoke = scene.children.find(
    (o) => o.isInstancedMesh && o.material.isShaderMaterial,
  );
  const chimneys = byKind("chimney");
  assert.equal(smoke.count, 7 * chimneys.length);
  const opacity = (i) => smoke.instanceColor.getX(i);
  chimneys[0].userData.action.activate();
  model.update(0, 0.6, false, false);
  assert.ok(opacity(6) > 0.45);
  assert.equal(opacity(13), 0);
  assert.notEqual(opacity(0), opacity(7));
  model.update(0, 3, false, false);
  assert.equal(opacity(6), 0);
});

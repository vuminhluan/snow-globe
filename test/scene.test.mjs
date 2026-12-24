import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { CameraRig } from "../src/camera.ts";
import { controls } from "../src/controls.ts";
import { makeVillage } from "../src/village.ts";
import { surprises } from "../src/surprises.ts";
import { cardAnchors } from "../src/layout.ts";
import { detailLevels } from "../src/model.ts";
import { VillageAudio } from "../src/audio.ts";
import { snowFriend } from "../src/snowman.ts";
import { underIce } from "../src/penguin.ts";
import { Achievements } from "../src/achievements.ts";
import { flyby, snowyPine } from "../src/winter.ts";

// Keep real geometry, bounds, LOD and raycasting. Skip rasterization in Node.
const noop = () => {};
globalThis.Path2D = class {};
const drawing = new Proxy(
  { createRadialGradient: () => ({ addColorStop: noop }) },
  { get: (ctx, key) => ctx[key] ?? noop },
);
const lenses = { tree: { style: {} } };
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
    style: {},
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
    w + "×" + h + " keeps the sole tree lens clear of the facing card",
    () => {
      const { rig, project, frame } = setup(w, h, touch);
      for (const [i, { angle }] of cardAnchors.entries()) {
        rig.rotate((rig.camera.rotation.y - angle) / 0.004, 0);
        frame();
        const { clientX, clientY } = project(byKind("card")[i], [0, 0, 0]);
        const [x, y] = lenses.tree.style.transform
          .match(/-?\d+(?=px)/g)
          .map(Number);
        assert.ok(Math.max(Math.abs(x - clientX), Math.abs(y - clientY)) > 30);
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
  test(
    w +
      "×" +
      h +
      " selects the café window, entrance, music box and all three cups",
    () => {
      const { rig, tap, frame } = setup(w, h, touch);
      const [pane, entrance] = byKind("cafe");
      assert.equal(tap(pane), "cafe");
      assert.equal(tap(entrance), "cafe");
      assert.equal(tap(entrance, [-0.35, -0.27, 0.23]), "cafe");
      rig.go("inside", "cafe");
      frame();
      assert.equal(tap(byKind("music")[0]), "music");
      const cups = byKind("cup");
      assert.equal(cups.length, 3);
      for (const cup of cups) {
        assert.equal(tap(cup, [0, 0, 0], touch ? 14 : 0), "cup");
        model.update(0, 0.08, false, true);
        for (const testCup of cups)
          assert.equal(testCup.rotation.z !== 0, testCup === cup);
        model.update(0, 0.6, false, true);
        frame();
      }
    },
  );
  test(w + "×" + h + " can reach each surprise beneath the tree", () => {
    const { rig, frame, canvas, project } = setup(w, h, touch);
    rig.go("inside", "tree");
    frame();
    assert.equal(byKind("gift").length, 3);
    for (const target of byKind("gift")) {
      const center = [0, 0.51, 0];
      const { clientX, clientY } = project(target, center);
      assert.ok(clientX >= 18 && clientX < w - 18 && clientY < h - 60);
      canvas.onpointermove(project(target, center));
      assert.equal(canvas.style.cursor, "pointer");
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
test("firs shed only existing snow from the bottom up, returning over 13.5s", () => {
  const { tap } = setup(390, 844, true);
  const tree = byKind("pine").find((o) => o.position.z === 11.85);
  const layers = tree.children[1].children;
  const falling = () => tree.children.slice(2).filter((o) => o.visible);
  assert.equal(tap(tree, [0, 0.6, 0]), "pine");
  model.update(0, 0.13, false, false);
  assert.ok(layers[0].scale.x < 1 && layers[1].scale.x === 1);
  assert.equal(falling().length, 4);
  model.update(0, 1.32, false, false);
  assert.ok(layers.every((o) => !o.visible));
  tree.userData.action.activate();
  model.update(0, 0.13, false, false);
  assert.equal(falling().length, 0);
  assert.ok(Math.abs(tree.rotation.z) > 0.04);
  model.update(0, 1.35, false, false);
  assert.deepEqual(
    layers.map((o) => o.visible),
    [true, false, false],
  );
  tree.userData.action.activate();
  model.update(0, 0.125, false, false);
  assert.equal(falling().length, 1);
  model.update(0, 0.35, false, false);
  assert.equal(falling().length, 0);
  model.update(0, 7.5, false, false);
  assert.ok(layers.every((o) => o.visible && o.scale.x < 1));
  model.update(0, 6, false, false);
  assert.ok(layers.every((o) => o.visible && o.scale.x === 1));
});
test("the flyby cues once and the music box cycles even while muted", () => {
  const music = new VillageAudio();
  for (const n of [1, 2, 3, 0, 1]) {
    music.ring("music");
    assert.equal(music.track, n);
  }
  for (let i = 0; i < 70; i++) model.update(i / 6, 1 / 6, false, false);
  const [team] = byKind("sleigh");
  const parcels = scene.children.filter((o) => o.name === "Flying parcel");
  assert.equal(parcels.length, 3);
  assert.ok(team.visible);
  const { tap } = setup(390, 844, true);
  assert.equal(tap(team, [0, 0.82, 0], 12), undefined);
  assert.equal(tap(team, [0, 0.82, 0], 12), undefined);
  for (let i = 0; i < 18; i++) {
    model.update(0, 0.1, false, false);
    if (i === 5) assert.ok(parcels.every((g) => g.visible));
    for (const gift of parcels)
      if (gift.visible) assert.ok(gift.position.y > 8);
  }
  assert.ok(parcels.every((g) => !g.visible));
  model.update(0, 15, false, false);
  assert.ok(!team.visible);
  assert.deepEqual(
    sounds.filter((s) => ["bell", "release"].includes(s)),
    ["bell", "release"],
  );
  assert.ok(sounds.filter((s) => s === "chuckle").length <= 1);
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

test("three independent cups and fallen objects reset only on a fresh visit", () => {
  const { tap, rig, frame } = setup(390, 844, true);
  rig.go("inside", "cafe");
  frame();
  const [left, middle, right] = byKind("cup");
  const shatters = () => sounds.filter((s) => s === "shatter").length;
  assert.equal(shatters(), 0);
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
  assert.equal(middle.visible, true);
  assert.equal(right.visible, true);
  rig.go("village");
  frame();
  model.update(0, 0.49, false, false);
  assert.equal(shatters(), 0);
  model.update(0, 0.01, false, false);
  assert.equal(shatters(), 1);
  rig.go("inside", "cafe");
  frame();
  assert.equal(tap(right), "cup");
  model.update(0, 3, false, true);
  assert.equal(shatters(), 1);
  const fresh = new T.Scene();
  makeVillage(fresh, noop);
  let count = 0;
  fresh.traverse((o) => {
    if (o.userData.action?.kind === "cup" && o.visible) count++;
  });
  assert.equal(count, 3);
});

test("snowman drops its hat last and stops reacting and turning once it falls", () => {
  const { tap, frame, rig } = setup(390, 844, true);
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
  assert.equal(bubble.visible, false);
  assert.equal(tap(friend, hit), undefined);
  tap(friend, hit, 0, 30);
  assert.equal(friend.rotation.y, yaw);
  const head = friend.children.find((o) => o.position.y === 1.28);
  const cap = friend.children.find((o) => o.position.y === 1.5 && o.visible);
  const impacts = () => sounds.filter((s) => s.endsWith("Impact"));
  model.update(0, 0.74, false, false);
  assert.deepEqual(impacts(), []);
  model.update(0, 0.03, false, false);
  assert.deepEqual(impacts(), ["headImpact"]);
  assert.ok(head.position.y < 0.4 && head.position.x > 0.5);
  assert.equal(cap.position.y, 1.5);
  model.update(0, 0.19, false, false);
  assert.deepEqual(impacts(), ["headImpact", "bodyImpact"]);
  model.update(0, 0.67, false, false);
  assert.ok(cap.position.y < 0.3);
  const landed = friend.children.map((o) => o.position.clone());
  rig.go("inside", "tree");
  frame();
  model.update(0, 30, false, false);
  assert.deepEqual(impacts(), ["headImpact", "bodyImpact"]);
  rig.go("village");
  frame();
  assert.equal(tap(head), undefined);
  tap(head, [0, 0, 0], 0, 40);
  assert.deepEqual(
    friend.children.map((o) => o.position),
    landed,
  );
  assert.equal(friend.rotation.y, yaw);
  assert.equal(bubble.visible, false);
});

for (const [w, h, touch] of [
  [1280, 800, false],
  [320, 884, true],
  [844, 390, true],
]) {
  test(
    w +
      "×" +
      h +
      " sees both holes, startles the penguin and sends it along the curved route",
    () => {
      const { tap, rig, frame, project } = setup(w, h, touch);
      rig.go("inside", "lake");
      frame();
      const [bird] = byKind("penguin");
      const openings = bird.parent.children.filter(
        (o) => o.name === "Ice opening",
      );
      assert.equal(openings.length, 2);
      const [near, far] = openings;
      for (const hole of openings) {
        for (const edge of [-0.6, 0.6]) project(hole, [edge, 0, 0]);
      }
      let t = 0;
      const tick = (dt = 0.05) => {
        t += dt;
        model.update(t, dt, false, false);
      };
      for (let i = 0; i < 500 && bird.visible; i++) tick();
      for (let i = 0; i < 420 && !bird.visible; i++) tick();
      assert.ok(bird.visible);
      assert.equal(bird.position.x, near.position.x);
      assert.equal(bird.position.z, near.position.z);
      for (let i = 0; i < 40; i++) tick();
      frame();
      sounds.length = 0;
      tap(bird, [0, 0.57, 0], touch ? 14 : 0);
      tick(0.14);
      frame();
      assert.deepEqual(
        sounds.filter((s) => s === "penguin"),
        ["penguin"],
      );
      tap(bird, [0, 0.57, 0]);
      let left = 0;
      for (let i = 0; i < 65; i++) {
        tick();
        if (bird.visible) {
          project(bird, [0, 0.6, 0]);
          left = Math.min(left, bird.position.x);
        }
      }
      assert.deepEqual(
        sounds.filter((s) => s === "penguin"),
        ["penguin"],
      );
      assert.equal(sounds.filter((s) => s === "dive").length, 1);
      assert.ok(left < -0.8);
      assert.equal(bird.visible, false);
      assert.equal(bird.position.x, far.position.x);
      assert.equal(bird.position.z, far.position.z);
      assert.ok(far.children.some((o) => o.visible && o.material?.transparent));
    },
  );
}

test("an undisturbed penguin pauses, slides slowly and dives at the far opening", () => {
  const [bird] = byKind("penguin");
  const far = bird.parent.children.filter((o) => o.name === "Ice opening")[1];
  let t = 0;
  const advance = (seconds) => {
    for (let i = 0; i < seconds * 20; i++) {
      t += 0.05;
      model.update(t, 0.05, false, false);
    }
  };
  for (let i = 0; i < 420 && !bird.visible; i++) advance(0.05);
  advance(2);
  const start = bird.position.clone();
  advance(9);
  assert.ok(start.distanceTo(bird.position) < 0.001);
  advance(4);
  assert.ok(
    bird.visible &&
      bird.position.z < start.z - 0.3 &&
      bird.position.z > far.position.z,
  );
  advance(3.5);
  assert.equal(bird.visible, false);
  assert.equal(bird.position.z, far.position.z);
});

test("all three gift reveals finish in separate open boxes and stay open across views", () => {
  const { tap, rig, frame } = setup(390, 844, true);
  rig.go("inside", "tree");
  frame();
  const [star, first, cookie] = byKind("gift");
  const last = scene.getObjectByName("gift-bird");
  const second = scene.getObjectByName("gift-second");
  const center = [0, 0.51, 0];
  for (const box of [cookie, first, star]) {
    assert.equal(tap(box, center), "gift");
    assert.equal(tap(box, center), undefined);
  }
  model.update(0, 0.31, false, false);
  assert.ok(first.rotation.z < -0.1);
  assert.ok(star.getObjectByName("gift-star-lid").position.y > 1.1);
  assert.equal(last.getObjectByName("gift-bird-toy").visible, false);
  model.update(0, 0.31, false, false);
  assert.ok(second.rotation.z < -0.1);
  model.update(0, 1.45, false, false);
  const boxes = [star, last, cookie];
  const lids = boxes.map((box) => box.getObjectByName(box.name + "-lid"));
  const toys = boxes.map((box) => box.getObjectByName(box.name + "-toy"));
  assert.ok(toys.every((o) => o.visible));
  rig.go("village");
  frame();
  model.update(0, 5, false, false);
  rig.go("inside", "tree");
  frame();
  assert.ok(toys.every((o) => !o.visible));
  const bounds = lids.map((lid) => new T.Box3().setFromObject(lid));
  for (const [i, b] of bounds.entries()) {
    assert.ok(b.min.y >= 0 && b.min.y < 0.06);
    for (const other of bounds.slice(i + 1)) assert.ok(!b.intersectsBox(other));
    for (const box of [...boxes, first, second]) {
      const base = box.getObjectByName(box.name + "-base");
      assert.ok(!b.intersectsBox(new T.Box3().setFromObject(base)));
    }
    // Looking straight down through the center hits the paper floor, not a solid top.
    const origin = boxes[i].position.clone();
    origin.y = 2;
    const ray = new T.Raycaster(origin, new T.Vector3(0, -1, 0));
    const [hit] = ray.intersectObject(
      boxes[i].getObjectByName(boxes[i].name + "-base"),
    );
    assert.ok(hit.point.y > 0 && hit.point.y < 0.1);
  }
  for (const box of [star, first, cookie])
    assert.equal(tap(box, center), undefined);
});

test("fresh gift sets can be opened in any order exactly once", () => {
  for (const a of [0, 1, 2])
    for (const b of [0, 1, 2]) {
      if (a === b) continue;
      const fresh = new T.Scene();
      const tick = surprises(fresh);
      const triggers = ["star", "first", "gingerbread"].map((n) =>
        fresh.getObjectByName("gift-" + n),
      );
      for (const i of [a, b, 3 - a - b]) {
        const box = triggers[i];
        const lid = fresh.getObjectByName(
          "gift-" + ["star", "bird", "gingerbread"][i] + "-lid",
        );
        assert.equal(lid.position.z, 0);
        box.userData.action.activate();
        tick(0, 5);
        assert.ok(lid.position.z > 1);
        const landed = lid.position.clone();
        box.userData.action.activate();
        tick(0, 0.4);
        assert.deepEqual(lid.position, landed);
      }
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

test("the sleigh enters the cloud at full size, reindeer first, leaving a short trail", () => {
  const sky = new T.Scene();
  const update = flyby(sky, noop);
  const team = sky.children.find((o) => o.userData.action?.kind === "sleigh");
  const cloud = sky.getObjectByName("Sleigh cloud");
  const trail = sky.children.find((o) => o.isPoints);
  const position = new T.Vector3();
  const core = new T.Vector3(3.28, 2.82, 2.54);
  let elapsed = 0;
  const at = (age) => {
    update(19.62 + age - elapsed);
    elapsed = 19.62 + age;
    sky.updateMatrixWorld();
  };
  function enclosed(part) {
    const name = part.name;
    // Every vertex is inside the opaque ellipsoid before culling, so
    // turning the camera cannot expose the disappearing section.
    let count = 0;
    part.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const transform = cloud.matrixWorld
        .clone()
        .invert()
        .multiply(mesh.matrixWorld);
      const pos = mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        position
          .fromBufferAttribute(pos, i)
          .applyMatrix4(transform)
          .divide(core);
        assert.ok(position.lengthSq() < 0.99, name);
        count++;
      }
    });
    assert.ok(count > 0);
  }
  at(-4);
  assert.ok(cloud.visible && !team.visible);
  const start = cloud.position.clone();
  for (const [age, count] of [
    [-1.61, 1],
    [-0.8, 2],
    [0.01, 3],
  ]) {
    at(age);
    assert.equal(team.children.filter((c) => c.visible).length, count);
    assert.equal(team.scale.x, 1.26);
    enclosed(
      team.getObjectByName(
        ["Lead reindeer", "Rear reindeer", "Santa and sleigh"][count - 1],
      ),
    );
  }
  at(19);
  assert.ok(cloud.visible && cloud.position.distanceTo(start) > 0.1);
  const scale = team.scale.clone();
  const altitude = team.position.y;
  for (const [name, entry] of [
    ["Lead reindeer", 24.38],
    ["Rear reindeer", 25.19],
    ["Santa and sleigh", 26],
  ]) {
    const part = team.getObjectByName(name);
    at(entry - 0.001);
    assert.ok(part.visible && team.visible && cloud.visible);
    assert.deepEqual(team.scale, scale);
    enclosed(part);
    at(entry + 0.001);
    assert.equal(part.visible, false);
  }
  assert.ok(team.position.y > altitude);
  assert.ok(!team.visible);
  at(26.2);
  const energy = () => Math.max(...trail.geometry.attributes.energy.array);
  assert.ok(trail.visible && energy() > 0.1);
  const before = energy();
  at(27.6);
  assert.ok(energy() < before);
  at(28.4);
  assert.ok(cloud.visible && !trail.visible);
});

test("only released gifts rustle and a flyby can have zero or one laugh", () => {
  const sky = new T.Scene(),
    cues = [];
  let chance = 0.2;
  const update = flyby(
    sky,
    (s) => cues.push(s),
    () => chance,
  );
  const { activate } = sky.children.find(
    (o) => o.userData.action?.kind === "sleigh",
  ).userData.action;
  activate();
  assert.deepEqual(cues, []);
  update(21);
  for (const laugh of [true, false, true]) {
    chance = laugh ? 0.2 : 0.86;
    activate();
    activate();
    update(2);
    activate();
    update(22.3);
    activate(); // Sack has reached the cloud.
    update(3);
    activate(); // No team in the sky.
    assert.deepEqual(cues, [
      "bell",
      "release",
      ...(laugh ? ["chuckle"] : []),
      "release",
    ]);
    cues.length = 0;
    update(56 + chance * 28 + 3);
  }
});

const views = [
  [1280, 800, false],
  [390, 844, true],
  [320, 884, true],
  [320, 568, true],
  [844, 390, true],
];
for (const [w, h, touch] of views) {
  test(
    w + "×" + h + " reaches the cottage lane and the fox beside the café",
    () => {
      const { tap, rig, frame } = setup(w, h, touch);
      const [tail] = byKind("fox");
      const targets = [...byKind("gnome"), tail];
      assert.equal(targets.length, 2);
      // Probe each hit area without consuming the per-visit state.
      for (const obj of targets) {
        const action = obj.userData.action;
        let hits = 0;
        const trigger = action.activate;
        action.activate = () => hits++;
        try {
          tap(obj, [0, obj.userData.hitHeight, 0]);
          assert.equal(hits, 1, obj.name);
          if (obj === tail) {
            const unit = h / (0.91 * Math.max(56, 55 / (w / h)));
            rig.pan(5 * unit, 15 * unit, h);
            rig.scale(-1.5);
            frame();
          }
          for (const dx of [-6, 0, 6]) {
            tap(obj, [0, obj.userData.hitHeight, 0], dx);
          }
          assert.equal(hits, 4, obj.name);
        } finally {
          action.activate = trigger;
        }
      }
      const head = scene.getObjectByName("Fox head");
      const shrub = scene.getObjectByName("Snowy shrub");
      const rustles = () => sounds.filter((s) => s === "fox").length;
      const before = rustles();
      assert.ok(!head.visible);
      assert.equal(tap(tail, [0, 0, 0], touch ? 14 : 0), undefined);
      tap(tail);
      model.update(1.1, 1.1, false, false);
      assert.equal(rustles(), before + 1);
      assert.ok(head.visible && head.rotation.z > 0.2);
      assert.ok(
        shrub.children[0].rotation.z > 0 && shrub.children[1].rotation.z < 0,
      );
      model.update(2.6, 1.5, false, false);
      assert.equal(head.visible, false);
      assert.ok(shrub.children[0].rotation.z === 0);
    },
  );
}

test("ribbon reveals the bell once and the garden keeper remains uncovered", () => {
  const { tap, rig, frame } = setup(390, 844, true);
  const [bell] = byKind("bell");
  const [keeper] = byKind("gnome");
  const rings = () => sounds.filter((s) => s === "bell").length;
  const before = rings();
  assert.equal(byKind("lantern").length, 0);
  assert.equal(byKind("cottage").length, 12);
  assert.ok(!bell.visible);
  const tree = bell.parent.parent.parent;
  assert.equal(tap(tree, [0, 0.77, 0]), "pine");
  model.update(1, 1, false, false);
  frame();
  assert.equal(rings(), before);
  assert.ok(bell.visible);
  tap(bell, [0, -0.63, 0], -6);
  model.update(1.1, 0.1, false, false);
  assert.ok(bell.rotation.z > 0.1);
  assert.equal(rings(), before + 1);
  tap(keeper, [0, 1.6, 0]);
  assert.ok(keeper.userData.inactive);
  rig.go("inside", "cafe");
  frame();
  model.update(16, 15, false, true);
  rig.go("village");
  frame();
  assert.ok(bell.visible && bell.rotation.z === 0);
  const count = rings();
  tap(bell, [0, -0.63, 0]);
  assert.equal(rings(), count + 1);
  assert.ok(keeper.userData.inactive);
  assert.ok(keeper.children.slice(1).every((o) => o.scale.y < 0.15));
});

test("slow taps cycle six hats, keeping the carrot and the face in each", (t) => {
  const friend = new T.Group();
  let now = 0;
  t.mock.method(performance, "now", () => now);
  const tick = snowFriend(friend, noop);
  const hats = friend.children.filter((o) => o.position.y === 1.5);
  const head = friend.children.find((o) => o.position.y === 1.28);
  assert.equal(hats.length, 6);
  const worn = () => hats.findIndex((o) => o.visible);
  const seen = new Set([worn()]);
  for (let i = 0; i < 8; i++) {
    now += 1000;
    const last = worn();
    friend.userData.action.activate();
    tick(0, 0.18);
    if (last !== worn()) {
      assert.ok(friend.position.y > 0.1);
      assert.equal(worn(), (last + 1) % 6);
    }
    tick(0, 0.82);
    assert.equal(hats.filter((o) => o.visible).length, 1);
    seen.add(worn());
    assert.ok(head.visible);
    const tip = new T.Vector3(0, 1.27, 1);
    friend.rotation.y += 0.5;
    friend.updateMatrixWorld();
    const ray = new T.Raycaster(
      friend.localToWorld(tip),
      new T.Vector3(0, 0, -1).transformDirection(friend.matrixWorld),
    );
    const meshes = [];
    friend.traverseVisible((o) => {
      if (o.isMesh) meshes.push(o);
    });
    const hit = ray.intersectObjects(meshes, false)[0];
    assert.ok(friend.worldToLocal(hit.point).z > 0.4);
  }
  assert.equal(seen.size, 6);
});

test("a single blue shadow crosses with a moving tail, followed by quiet ice", () => {
  const ice = new T.MeshStandardMaterial();
  const tick = underIce(ice);
  const shader = {
    uniforms: {},
    vertexShader: T.ShaderLib.standard.vertexShader,
    fragmentShader: T.ShaderLib.standard.fragmentShader,
  };
  ice.onBeforeCompile(shader);
  assert.match(shader.vertexShader, /lakePoint = position/);
  assert.match(shader.fragmentShader, /float shade = max/);
  const [first, second] = shader.uniforms.shoal.value;
  tick(1, 1);
  assert.ok(first.x < -1);
  tick(9, 8);
  assert.ok(Math.abs(first.x) < 0.2 && second.x > 1);
  const tail = first.w;
  tick(9.3, 0.3);
  assert.notEqual(first.w, tail);
  tick(14, 4.7);
  assert.ok(first.x > 1);
  tick(16, 2);
  tick(25, 9);
  assert.ok(Math.abs(first.x) > 1 && Math.abs(second.x) > 1);
});

for (const [w, h, touch] of views) {
  test(
    w + "×" + h + " can zoom and pan to both openings without a lake marker",
    () => {
      const { rig, frame, project } = setup(w, h, touch);
      const [lake] = byKind("lake");
      rig.pan(0, (-14 * h) / (0.91 * Math.max(56, 55 / (w / h))), h);
      rig.scale(-3);
      frame();
      for (const o of lake.children.filter((o) => o.name === "Ice opening")) {
        for (const x of [-0.6, 0.6]) project(o, [x, 0, 0]);
      }
      assert.equal(rig.mode, "village");
      rig.camera.aspect = h / w;
      frame();
      assert.ok(rig.camera.matrixWorld.elements.every(Number.isFinite));
    },
  );
}

test("only five successful rings in a rolling five seconds drop the bell once", (t) => {
  const clearing = new T.Scene();
  let now = 0,
    rings = 0,
    impacts = 0;
  t.mock.method(performance, "now", () => now);
  const tick = snowyPine(
    clearing,
    9.4,
    -5.35,
    2.2,
    () => rings++,
    () => impacts++,
  );
  const tree = clearing.children[0],
    bell = clearing.getObjectByName("Brass bell");
  const ring = bell.userData.action.activate;
  function wait(seconds) {
    now += seconds * 1000;
    tick(now / 1000, seconds);
    clearing.updateMatrixWorld();
  }
  ring();
  assert.equal(rings, 0);
  tree.userData.action.activate();
  wait(2);
  const center = bell.localToWorld(new T.Vector3(0, -0.63, 0));
  for (const yaw of [-1, -0.33, 0.24]) {
    const dir = new T.Vector3(Math.sin(yaw), 0.2, Math.cos(yaw)).normalize();
    const ray = new T.Raycaster(
      center.clone().addScaledVector(dir, 6),
      dir.negate(),
    );
    const first = ray
      .intersectObject(tree)
      .find((hit) => hit.object.visible && hit.object.parent.visible);
    assert.equal(first?.object.parent.name, "Brass bell");
  }
  for (let i = 0; i < 6; i++) {
    ring();
    ring();
    wait(1.4);
  }
  assert.equal(rings, 6);
  assert.ok(!bell.userData.inactive);
  wait(6);
  for (let i = 0; i < 4; i++) {
    ring();
    wait(0.5);
  }
  assert.ok(!bell.userData.inactive);
  ring();
  assert.equal(rings, 11);
  wait(0.2);
  assert.equal(impacts, 0);
  wait(0.65);
  assert.equal(impacts, 1);
  assert.ok(bell.parent === clearing && bell.userData.inactive);
  assert.equal(bell.rotation.z, Math.PI / 2);
  const bounds = new T.Box3().setFromObject(bell, true);
  assert.ok(bounds.min.y < 0 && bounds.min.y > -0.12 && bounds.max.y > 0.3);
  const final = bell.position.clone();
  tree.userData.action.activate();
  wait(16);
  ring();
  assert.ok(bell.position.equals(final));
  assert.equal(rings, 11);
  assert.equal(impacts, 1);
});

test("the third successful gift guarantees a visible laugh even without audio", () => {
  const sky = new T.Scene();
  const progress = new Achievements();
  const tick = flyby(
    sky,
    noop,
    () => 0.99,
    () => progress.laughed(),
  );
  const drop = sky.children.find((o) => o.userData.action?.kind === "sleigh")
    .userData.action.activate;
  tick(21);
  for (let i = 0; i < 2; i++) {
    drop();
    drop();
    tick(2);
    assert.deepEqual(progress.unlocked, []);
  }
  drop();
  tick(0.2);
  assert.ok(sky.getObjectByName("Santa laughs").visible);
  assert.deepEqual(progress.unlocked, ["jolly"]);
  tick(2);
  assert.ok(!sky.getObjectByName("Santa laughs").visible);
});

test("village awards follow simultaneous switches and completed animations", () => {
  const fresh = new T.Scene(),
    notices = [];
  const progress = new Achievements((id) => notices.push(id));
  const village = makeVillage(fresh, noop, noop, progress);
  const actions = {};
  fresh.traverse((o) => {
    const action = o.userData.action;
    if (action) (actions[action.kind] ??= []).push(action.activate);
  });
  const { lamp, cottage, cup, snowman, gift } = actions;
  for (const [lights, n, award] of [
    [lamp, lamp.length, "lamps"],
    [cottage, 5, "cottages"],
  ]) {
    for (const flip of lights.slice(0, n - 1).reverse()) flip();
    lights[0]();
    lights[n - 1]();
    assert.ok(!progress.unlocked.includes(award));
    lights[0]();
    assert.ok(progress.unlocked.includes(award));
    lights[0]();
    lights[0]();
  }
  let clock = 0;
  const advance = (dt, inside = false) =>
    village.update((clock += dt), dt, false, inside);
  for (const drop of cup) for (let i = 0; i < 3; i++) drop();
  advance(0.77, true);
  assert.deepEqual(notices, ["lamps", "cottages"]);
  advance(0.02);
  assert.deepEqual(notices, ["lamps", "cottages", "cups"]);
  for (const fall of snowman) for (let i = 0; i < 5; i++) fall();
  gift[1]();
  advance(1.4);
  assert.equal(notices.length, 3);
  advance(0.02);
  gift[0]();
  advance(1.03);
  assert.equal(notices.at(-1), "snowmen");
  advance(0.02);
  advance(4);
  assert.deepEqual(notices, ["lamps", "cottages", "cups", "snowmen", "star"]);
  assert.deepEqual(progress.unlocked, notices);
});

test("every lamp can be selected by its light on a zoomed phone", () => {
  for (const lamp of byKind("lamp")) {
    const { tap, rig, frame } = setup(390, 844, true);
    const unit = 390 / (0.91 * 55);
    rig.pan(-lamp.position.x * unit, -lamp.position.z * unit, 844);
    rig.scale(-2);
    rig.rotate(0, 170);
    frame();
    // Rotate past a roof if it hides the post from this approach.
    for (let angle = 0; angle < 8; angle++) {
      if (tap(lamp, [0, 0.89, 0]) === "lamp") break;
      rig.rotate(196, 0);
      frame();
      assert.ok(angle < 7);
    }
    assert.equal(tap(lamp, [0, 0.89, 0], 7), "lamp");
  }
});

test("the fox trail has low upward-facing rims and two firs behind the shrub", () => {
  const trail = scene.getObjectByName("Paw prints");
  const bounds = new T.Box3().setFromObject(trail, true);
  assert.ok(bounds.min.y >= 0 && bounds.max.y < 0.02);
  const mesh = trail.children[0];
  const { position, normal } = mesh.geometry.attributes;
  let rim = 0;
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > 0.014 && normal.getY(i) > 0.5) rim++;
  }
  assert.ok(rim > 0);
  const { x, z } = scene.getObjectByName("Snowy shrub").position;
  const shelter = byKind("pine").filter(
    (o) =>
      Math.abs(o.position.x - x) < 1 &&
      o.position.z < z &&
      o.position.z > z - 2,
  );
  assert.equal(shelter.length, 2);
  assert.notEqual(shelter[0].scale.y, shelter[1].scale.y);
});

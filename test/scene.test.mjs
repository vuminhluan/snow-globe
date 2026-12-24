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
import { flyby } from "../src/winter.ts";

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
    sounds.filter((s) => s !== "chuckle"),
    ["sleigh", "release"],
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
  model.update(0, 0.99, false, true);
  assert.equal(shatters(), 0);
  model.update(0, 0.02, false, true);
  assert.equal(shatters(), 1);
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
    update(18.6 + age - elapsed);
    elapsed = 18.6 + age;
    sky.updateMatrixWorld();
  };
  at(19);
  assert.ok(!cloud.visible);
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
  assert.ok(!cloud.visible && !trail.visible);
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
    update(21.2);
    activate(); // Sack has reached the cloud.
    update(3);
    activate(); // No team in the sky.
    assert.deepEqual(cues, [
      "sleigh",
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
    w +
      "×" +
      h +
      " reaches each new discovery from the village and the fox from shore",
    () => {
      const { tap, rig, frame } = setup(w, h, touch);
      const [tail] = byKind("fox");
      const targets = [...byKind("lantern"), ...byKind("bell"), tail];
      assert.equal(targets.length, 5);
      // Probe each hit area without consuming the per-visit state.
      for (const obj of targets) {
        const action = obj.userData.action;
        let hits = 0;
        const trigger = action.activate;
        action.activate = () => hits++;
        try {
          for (const dx of [-6, 0, 6]) {
            tap(obj, [0, obj.userData.hitHeight, 0], dx);
          }
          assert.equal(hits, 3, obj.name);
        } finally {
          action.activate = trigger;
        }
      }
      rig.go("inside", "lake");
      frame();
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

test("the bow uncovers a swinging bell and the three lanterns stay lit across views", () => {
  const { tap, rig, frame } = setup(390, 844, true);
  const [bank] = byKind("bell");
  const bell = bank.getObjectByName("Brass bell");
  const rings = () => sounds.filter((s) => s === "bell").length;
  assert.ok(!bell.visible);
  assert.equal(tap(bank, [0, 1.42, 0]), undefined);
  model.update(1, 1, false, false);
  frame();
  assert.equal(rings(), 0);
  assert.ok(bell.visible);
  assert.equal(tap(bank, [0, 0.8, 0]), undefined);
  model.update(1.1, 0.1, false, false);
  assert.ok(bell.rotation.z > 0.1);
  assert.equal(rings(), 1);
  const lamps = byKind("lantern");
  for (const obj of [lamps[1], lamps[0], lamps[2]]) {
    assert.ok(!obj.userData.inactive);
    assert.equal(tap(obj, [0, 0.73, 0]), undefined);
    assert.ok(obj.userData.inactive);
  }
  rig.go("inside", "lake");
  frame();
  model.update(9, 7.9, false, false);
  rig.go("village");
  frame();
  assert.ok(bell.visible && bell.rotation.z === 0);
  tap(bank, [0, 0.8, 0]);
  assert.equal(rings(), 2);
  for (const obj of lamps) {
    tap(obj, [0, 0.73, 0]);
    let pools = 0;
    obj.traverseVisible((o) => {
      if (o.geometry?.type === "PlaneGeometry") {
        assert.ok(
          o.material.opacity > 0.8 && o.geometry.parameters.width > 3.1,
        );
        pools++;
      }
    });
    assert.equal(pools, 1);
    assert.ok(obj.userData.inactive);
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { CameraRig } from "../src/camera.ts";
import {
  cafe,
  neighbors,
  stops,
  paths,
  lake,
  friends,
  houses,
  pines,
  lamps,
  lanterns,
  bellDrift,
  benches,
} from "../src/layout.ts";

test("every stop is reachable from the plaza and has a return path", () => {
  const seen = new Set(["plaza"]);
  for (const id of seen) {
    assert.ok(stops[id]);
    for (const next of neighbors(id)) {
      assert.ok(neighbors(next).includes(id));
      seen.add(next);
    }
  }
  assert.equal(seen.size, Object.keys(stops).length);

  assert.ok(houses.length >= 12 && houses.length <= 20);
});

test("Painted paths leave clearance around scenery and stay on shore", () => {
  const obstacles = [
    [0, -1, 5.2],
    ...houses.map(([x, z]) => [x, z, 3.85]),
    ...pines.map(([x, z, r]) => [x, z, r * 0.55 + 0.38]),
    ...friends.map(([x, z]) => [x, z, 1.06]),
    ...lamps.map(([x, z]) => [x, z, 0.94]),
    ...lanterns.map(([x, z]) => [x, z, 1.22]),
    [...bellDrift, 1.6],
    ...benches.map(([x, z]) => [x, z, 1.32]),
  ];
  for (const [a, b] of paths) {
    const [x0, z0] = stops[a],
      [x1, z1] = stops[b];
    for (let step = 0; step <= 100; step++) {
      const x = x0 + ((x1 - x0) * step) / 100,
        z = z0 + ((z1 - z0) * step) / 100;
      for (const [ox, oz, r] of obstacles)
        assert.ok(
          Math.hypot(x - ox, z - oz) > r,
          `${a} to ${b} near ${ox}, ${oz}`,
        );
      assert.ok(
        Math.hypot(
          (x - lake.x) / (lake.rx + 0.5),
          (z - lake.z) / (lake.rz + 0.5),
        ) > 1,
      );
    }
  }
});

for (const touch of [false, true]) {
  const screen = touch ? "phone" : "desktop";
  test(
    screen + " fades in place and restores the exact village pose and zoom",
    () => {
      const rig = new CameraRig(touch);
      rig.camera.aspect = touch ? 390 / 844 : 1.6;
      rig.go("village");
      rig.update(1);
      rig.pan(105, 52, 800);
      rig.scale(-0.27);
      rig.rotate(178, 45);
      rig.update(0);
      const village = rig.camera.matrixWorld.clone();
      for (const view of ["tree", "lake", "cafe", 0, 1, 2, 3, 4, 5]) {
        rig.go("inside", view);
        rig.update(0.12);
        assert.deepEqual(rig.camera.matrixWorld, village);
        assert.ok(rig.fade > 0);
        rig.update(0.11);
        assert.equal(rig.fade, 1);
        const eye = rig.camera.position.clone(),
          start = rig.camera.quaternion.clone();
        rig.update(0.25);
        assert.equal(rig.fade, 0);
        rig.rotate(120, -90);
        rig.update(0.01);
        const release = rig.camera.quaternion.clone();
        assert.equal(start.equals(release), typeof view === "number");
        rig.update(1);
        assert.deepEqual(rig.camera.position, eye);
        assert.ok(rig.camera.quaternion.equals(release));
        rig.locked = true;
        rig.rotate(500, 800);
        rig.go("village");
        rig.update(1);
        assert.ok(rig.camera.quaternion.equals(release));
        assert.equal(rig.mode, "inside");
        rig.locked = false;
        rig.go("village");
        rig.update(1);
        assert.deepEqual(rig.camera.matrixWorld, village);
      }
    },
  );
  test(
    screen + " can look down at ice, up at sky and around within the window",
    () => {
      const rig = new CameraRig(touch);
      rig.go("inside", "lake");
      rig.update(1);
      rig.rotate(0, -1000);
      rig.update(0);
      const ray = rig.camera.getWorldDirection(new Vector3());
      const hit = rig.camera.position
        .clone()
        .addScaledVector(ray, -rig.camera.position.y / ray.y);
      assert.ok(Math.abs(hit.z - lake.z) < lake.rz);
      rig.rotate(0, 1600);
      rig.update(0);
      assert.ok(rig.camera.getWorldDirection(ray).y > 0.97);
      rig.go("inside", "cafe");
      rig.update(1);
      rig.rotate(-1000, 2000);
      rig.update(0);
      assert.ok(Math.abs(rig.camera.rotation.y - cafe.yaw) <= 0.55 + 1e-10);
      assert.ok(rig.camera.rotation.x <= 0.18);
    },
  );
}

import {
  approaches,
  lanes,
  nearestPoint,
  shrubs,
  chooseBranches,
  ornaments,
} from "../src/layout.ts";

test("all doorsteps lead to the closest lane without crossing scenery", () => {
  assert.equal(houses.length, approaches.length);
  const obstacles = [
    ...benches.map(([x, z]) => [x, z, 1.2]),
    ...lamps.map(([x, z]) => [x, z, 0.44]),
    ...lanterns.map(([x, z]) => [x, z, 0.46]),
    [...bellDrift, 1.01],
    ...pines.map(([x, z, r]) => [x, z, r * 0.51]),
    ...shrubs,
  ];
  for (const { door, end, length } of approaches) {
    assert.ok(length > 1.5 && length < 3.5);
    const distance = (p, a, b) => {
      const [x, z] = nearestPoint(p, a, b);
      return Math.hypot(p[0] - x, p[1] - z);
    };
    assert.equal(
      Math.min(...lanes.map(([a, b]) => distance(door, a, b))),
      length,
    );
    assert.ok(lanes.some(([a, b]) => distance(end, a, b) < 1e-8));
    for (const [x, z, r] of obstacles)
      assert.ok(
        distance([x, z], door, end) > r + 0.55,
        JSON.stringify([door, x, z]),
      );
  }
});

test("six separated branch slots clear the baubles even at the edges of the random range", () => {
  for (const n of [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 0.99999]) {
    const cards = chooseBranches(() => n);
    assert.equal(cards.length, 6);
    for (const [i, { angle, r, y }] of cards.entries()) {
      const gap = (a, b) =>
        Math.hypot(
          r * Math.sin(angle) - b * Math.sin(a),
          r * Math.cos(angle) - b * Math.cos(a),
        );
      for (const other of cards.slice(0, i))
        assert.ok(gap(other.angle, other.r) > 1.4);
      for (const o of ornaments(y < 5 ? 0 : 1, y < 5 ? 4 : 3.24))
        assert.ok(gap(o.angle, o.radius) > 0.86);
    }
  }
});

for (const touch of [true, false]) {
  test(
    (touch ? "phone" : "desktop") +
      " orbits stay on the same sphere and push/pull has no fade",
    () => {
      const rig = new CameraRig(touch);
      rig.camera.aspect = touch ? 390 / 844 : 1.6;
      for (const mode of ["globe", "village"]) {
        const center = new Vector3(0, mode === "globe" ? 10 : 2, 0);
        for (const zoom of [-10, 0.3, 0.5, 10]) {
          rig.scale(zoom);
          rig.update(0);
          const d = rig.camera.position.distanceTo(center);
          for (const [dx, dy] of [
            [125, 0],
            [0, 80],
            [-150, -100],
            [0, -1500],
            [62, -1300],
            [12, 2000],
          ]) {
            rig.rotate(dx, dy);
            rig.update(0);
            assert.ok(
              Math.abs(rig.camera.position.distanceTo(center) - d) < 1e-8,
            );
          }
        }
        rig.go(mode);
        rig.update(0.23);
        assert.equal(rig.fade, 1);
        rig.update(0.23);
        rig.rotate(140, 40);
        rig.update(0);
        const q = rig.camera.quaternion.clone();
        rig.go(mode === "globe" ? "village" : "globe");
        let previous = rig.camera.position.length();
        for (let i = 0; i < 20; i++) {
          rig.update(0.05);
          const d = rig.camera.position.length();
          assert.ok(mode === "globe" ? d < previous : d > previous);
          assert.equal(rig.fade, 0);
          assert.ok(rig.camera.quaternion.angleTo(q) < 1e-6);
          previous = d;
        }
        assert.equal(rig.changing, false);
      }
    },
  );
}

test("Reset from inside fades to the default village instead of restoring a custom orbit", () => {
  const rig = new CameraRig();
  rig.camera.aspect = 1.6;
  rig.go("village");
  rig.update(1);
  rig.go("village");
  rig.update(1);
  const initial = rig.camera.matrixWorld.clone();
  rig.pan(70, 5, 700);
  rig.rotate(200, 30);
  rig.scale(-0.35);
  rig.update(0);
  assert.ok(!rig.camera.matrixWorld.equals(initial));
  rig.go("inside", "lake");
  rig.update(1);
  rig.go("village", undefined, true);
  rig.update(0.23);
  assert.equal(rig.fade, 1);
  rig.update(0.23);
  assert.equal(rig.fade, 0);
  assert.deepEqual(rig.camera.matrixWorld, initial);
});

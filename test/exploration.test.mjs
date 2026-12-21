import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { CameraRig } from "../src/camera.ts";
import {
  entries,
  neighbors,
  stops,
  paths,
  lake,
  friends,
  houses,
  pines,
  lamps,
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
  for (const { stop } of Object.values(entries)) assert.ok(seen.has(stop));
  assert.ok(houses.length >= 12 && houses.length <= 20);
});

test("walking segments leave clearance around scenery and stay on shore", () => {
  const obstacles = [
    [0, -1, 5.2],
    ...houses.map(([x, z]) => [x, z, 3.85]),
    ...pines.map(([x, z, r]) => [x, z, r * 0.55 + 0.38]),
    ...friends.map(([x, z]) => [x, z, 1.06]),
    ...lamps.map(([x, z]) => [x, z, 0.94]),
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

test("district entry, zoom and pan, and exact reset across modes", () => {
  const rig = new CameraRig();
  const initial = rig.camera.position.clone();
  for (const [district, { stop }] of Object.entries(entries)) {
    rig.go("village");
    rig.update(2);
    const elevated = rig.camera.position.clone();
    rig.pan(20, 32, 800);
    rig.scale(-0.4);
    rig.rotate(42, 5);
    rig.update(1);
    assert.ok(elevated.distanceTo(rig.camera.position) > 1);
    rig.go("inside", district);
    for (let i = 0; i < 160; i++) {
      rig.update(1 / 60);
      assert.ok(rig.camera.position.y >= 1.619);
    }
    assert.equal(rig.stop, stop);
    assert.equal(rig.glass, 0);
    assert.equal(rig.camera.position.y, 1.62);
    rig.go("globe");
    rig.update(3);
    assert.equal(rig.glass, 1);
    assert.deepEqual(rig.camera.position, initial);
  }
});

test("only adjacent walks, steady eyes, free look, no overlap, interruptible exit", () => {
  const rig = new CameraRig();
  rig.go("inside");
  rig.update(3);
  rig.walk("north");
  assert.equal(rig.walking, false);
  rig.walk("eastBow");
  rig.walk("westBow");
  rig.update(0.8);
  assert.ok(rig.walking);
  assert.equal(rig.camera.position.y, 1.62);
  assert.ok(rig.camera.position.x > 0);
  assert.deepEqual(rig.destinations, []);
  rig.rotate(195, -23);
  rig.update(0.5);
  assert.ok(Math.abs(rig.camera.rotation.y) > 0.8);
  rig.update(3);
  assert.equal(rig.stop, "eastBow");
  assert.ok(rig.destinations.includes("plaza"));
  rig.walk("plaza");
  rig.update(0.75);
  rig.go("globe");
  rig.update(3);
  assert.equal(rig.walking, false);
  assert.equal(rig.mode, "globe");
  assert.equal(rig.changing, false);
});

test("entry frames the star and both forward navigation points", () => {
  const rig = new CameraRig();
  const camera = rig.camera;
  camera.aspect = 4 / 3;
  rig.go("inside");
  rig.update(3);
  camera.updateMatrixWorld();
  for (const p of [
    new Vector3(0, 15.62, -1),
    new Vector3(3.25, 0.31, 3.9),
    new Vector3(-3.25, 0.31, 3.9),
  ]) {
    p.project(camera);
    assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95, JSON.stringify(p));
  }
});

test("entry and exit clear the tree and roofs from rotated, zoomed and panned views", () => {
  for (const mode of ["globe", "village"]) {
    for (const district of Object.keys(entries)) {
      for (let i = 0; i < 16; i++) {
        const rig = new CameraRig();
        rig.go(mode);
        rig.update(3);
        rig.rotate((i * 2 * Math.PI) / 0.005 / 16, -700);
        rig.scale(-2);
        rig.update(3);
        rig.pan(750, -700, 800);
        rig.update(3);
        for (const dest of ["inside", "globe"]) {
          const last = rig.camera.position.clone();
          rig.go(dest, district);
          for (let f = 0; f < 160; f++) {
            rig.update(1 / 60);
            const p = rig.camera.position;
            assert.ok(p.distanceTo(last) < 7);
            last.copy(p);
            if (p.y < 16) assert.ok(Math.hypot(p.x, p.z + 1) > 4.5);
            if (p.y < 7.5) {
              for (const [x, z] of houses)
                assert.ok(Math.hypot(p.x - x, p.z - z) > 3.65);
            }
          }
        }
      }
    }
  }
});

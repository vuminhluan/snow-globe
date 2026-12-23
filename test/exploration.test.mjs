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
      for (const view of ["tree", "lake", "cafe", 0, 1, 2]) {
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
      assert.ok(Math.abs(rig.camera.rotation.y - cafe.yaw) <= 0.36);
      assert.ok(rig.camera.rotation.x <= 0.18);
    },
  );
}

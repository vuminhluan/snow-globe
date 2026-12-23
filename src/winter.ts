import * as T from "three";
import {
  ball,
  bake,
  block,
  cyl,
  gold,
  group,
  line,
  pine,
  red,
  snow,
  TAU,
} from "./model.ts";

export function snowyPine(scene: T.Scene, x: number, z: number, size: number) {
  const trunk = group(scene, x, 0, z);
  trunk.scale.setScalar(size);
  const canopy = group(trunk);
  const cover = group(trunk);
  pine(canopy, 0, 0, 1, cover);
  bake(canopy);
  bake(cover);
  const clumps = Array.from({ length: 10 }, () =>
    ball(trunk, 0, 0, 0, 1, 1, 1, snow),
  );
  let age = 10;
  trunk.userData.hitRadius = 19;
  trunk.userData.hitHeight = 0.7;
  trunk.userData.action = {
    kind: "pine",
    activate() {
      age = 0;
    },
  };
  return (t: number, dt: number) => {
    age += dt;
    const lost =
      T.MathUtils.smoothstep(age, 0, 0.65) *
      (1 - T.MathUtils.smoothstep(age, 3.5, 7));
    cover.scale.set(1 - 0.16 * lost, 1, 1 - 0.16 * lost);
    cover.position.y = -0.012 * lost;
    trunk.rotation.z =
      0.016 * Math.sin(t * 0.78 + x + z) +
      0.22 * Math.sin(age * 8) * Math.exp(-age * 1.6);
    clumps.forEach((c, i) => {
      const a = age - i * 0.048;
      const h = 0.48 + 0.36 * (i % 3) - 2.3 * a * a;
      c.visible = a > 0 && h > 0;
      if (!c.visible) return;
      const r = 0.36 - 0.08 * (i % 3) + 0.45 * a;
      c.position.set(r * Math.cos(i * 2.4), h, r * Math.sin(i * 2.4));
      c.scale.setScalar((0.05 + 0.017 * (i % 3)) * Math.min(1, h * 6));
    });
  };
}

export function flyby(scene: T.Scene, ring: () => void) {
  const team = group(scene);
  const sleigh = group(team, -2.1);
  const scarlet = "#de3030",
    trim = "#ffcc59";
  for (const s of [-1, 1]) {
    const z = s * 0.46;
    line(
      sleigh,
      [
        [-1.32, -0.48, z],
        [0.95, -0.48, z],
        [1.42, -0.28, z],
        [1.28, -0.06, z],
      ],
      0.073,
      trim,
    );
    for (const x of [-0.7, 0.72])
      cyl(sleigh, x, -0.27, z, 0.06, 0.06, 0.46, gold);
    line(
      sleigh,
      [
        [-1.21, 0.81, z],
        [-0.92, 0.15, z],
        [0.94, 0.15, z],
        [1.1, 0.48, z],
      ],
      0.102,
      trim,
    );
  }
  block(sleigh, 0, 0.13, 0, 2.07, 0.56, 1.03, scarlet, 0.16);
  block(sleigh, -1.02, 0.47, 0, 0.36, 0.79, 1.08, red, 0.11).rotation.z = 0.29;
  ball(sleigh, -0.58, 0.8, 0, 0.54, 0.61, 0.53, "#966138");
  ball(sleigh, 0.34, 0.82, 0, 0.51, 0.63, 0.5, scarlet);
  ball(sleigh, 0.41, 1.45, 0, 0.39, 0.39, 0.38, "#ffc293");
  ball(sleigh, 0.63, 1.25, 0, 0.3, 0.34, 0.38, snow);
  for (const s of [-1, 1]) {
    ball(sleigh, 0.67, 1.51, s * 0.25, 0.05, 0.06, 0.05, "#342920");
    line(
      sleigh,
      [
        [0.34, 1, s * 0.39],
        [0.73, 0.87, s * 0.46],
        [0.96, 1.08, s * 0.4],
      ],
      0.14,
      scarlet,
    );
    ball(sleigh, 0.96, 1.08, s * 0.4, 0.15, 0.16, 0.15, "#2c5443");
  }
  cyl(sleigh, 0.4, 1.72, 0, 0.43, 0.43, 0.14, snow);
  cyl(sleigh, 0.23, 1.96, 0, 0.025, 0.42, 0.56, scarlet).rotation.z = 0.59;
  ball(sleigh, 0.04, 2.2, 0, 0.12, 0.12, 0.12, snow);
  const coat = "#aa5c2c",
    dark = "#512e25";
  for (const x of [0.69, 2.95]) {
    const deer = group(team, x, 0.38 + x * 0.13);
    ball(deer, 0, 0, 0, 0.75, 0.37, 0.36, coat);
    ball(deer, -0.68, 0.23, 0, 0.2, 0.11, 0.13, snow);
    ball(deer, 0.52, 0.32, 0, 0.26, 0.59, 0.25, coat).rotation.z = -0.38;
    ball(deer, 0.82, 0.77, 0, 0.43, 0.27, 0.29, coat);
    ball(deer, 1.22, 0.78, 0, 0.115, 0.115, 0.115, scarlet);
    for (const s of [-1, 1]) {
      const z = s * 0.2;
      ball(deer, 0.9, 0.86, z, 0.063, 0.062, 0.063, dark);
      line(
        deer,
        [
          [0.7, 0.91, z],
          [0.44, 1.25, z * 1.6],
          [0.21, 1.48, z * 2],
        ],
        0.055,
        dark,
      );
      line(
        deer,
        [
          [0.43, 1.23, z * 1.6],
          [0.48, 1.6, z * 2],
        ],
        0.046,
        dark,
      );
      for (const d of [-1, 1]) {
        line(
          deer,
          [
            [d * 0.37, 0, z],
            [d * 0.63, -0.34, z],
            [d * (0.84 + s * 0.13), -0.53 + s * 0.14, z],
          ],
          0.082,
          coat,
        );
      }
    }
    cyl(deer, 0.54, 0.36, 0, 0.28, 0.28, 0.14, scarlet).rotation.z = -0.38;
  }
  line(
    team,
    [
      [-1.16, 1.05, 0],
      [-0.14, 0.4, 0],
      [1.19, 0.83, 0],
      [2.45, 0.54, 0],
      [3.5, 1.09, 0],
    ],
    0.029,
    trim,
  );
  bake(team);
  team.traverse((o) => (o.castShadow = false));
  const light = new T.MeshBasicMaterial({
    color: "#ffde84",
    toneMapped: false,
  });
  const trail = Array.from({ length: 15 }, () =>
    ball(scene, 0, 0, 0, 1, 1, 1, light),
  );
  let age = -18;
  function path(p: T.Vector3, u: number) {
    p.set(
      -20 + 40 * u,
      11.6 + 2.4 * Math.sin(Math.PI * u),
      3.4 + 2.4 * Math.sin(TAU * u),
    );
  }
  return (dt: number) => {
    const old = age;
    age += dt;
    if (age >= 0 && old < 0) ring();
    if (age > 13) age = -56 - Math.random() * 28;
    team.visible = age >= 0 && age < 11;
    if (team.visible) {
      const u = age / 11;
      path(team.position, u);
      team.rotation.y = -0.35 * Math.cos(u * TAU);
      team.rotation.z = 0.16 * Math.cos(u * Math.PI);
      team.scale.setScalar(T.MathUtils.smoothstep(Math.min(u, 1 - u), 0, 0.09));
    }
    trail.forEach((dot, i) => {
      const life = (age + i * 0.089) % 1.35;
      const u = (age - life) / 11;
      dot.visible = u > 0.06 && u < 0.96;
      if (!dot.visible) return;
      path(dot.position, u);
      dot.position.x -= 2.85;
      dot.position.y += 0.36 * Math.sin(i * 12.2) - life * 0.34;
      dot.scale.setScalar(0.15 * (1 - life / 1.35));
    });
  };
}

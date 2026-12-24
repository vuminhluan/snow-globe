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
  present,
  red,
  shape,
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

const scarlet = "#e02f36",
  trim = "#ffcf64",
  mittens = "#234c42",
  eyes = "#402628";
const sackX = -0.82;

function sleighModel(team: T.Group) {
  const sleigh = group(team);
  const rear = group(team);
  const lead = group(team);
  sleigh.name = "Santa and sleigh";
  rear.name = "Rear reindeer";
  lead.name = "Lead reindeer";
  // Rounded hull, rolled edges and brass runners.
  ball(sleigh, 0, 0.17, 0, 1.35, 0.41, 0.71, red);
  ball(sleigh, -1.08, 0.54, 0, 0.26, 0.64, 0.65, scarlet).rotation.z = 0.39;
  ball(sleigh, 1.08, 0.32, 0, 0.27, 0.43, 0.63, scarlet).rotation.z = -0.4;
  for (const s of [-1, 1]) {
    const z = s * 0.49;
    line(
      sleigh,
      [
        [-1.43, -0.42, z],
        [-0.82, -0.52, z],
        [0.94, -0.52, z],
        [1.51, -0.29, z],
        [1.43, -0.06, z],
        [1.29, -0.1, z],
      ],
      0.071,
      trim,
    );
    for (const x of [-0.72, 0.72])
      cyl(sleigh, x, -0.27, z, 0.061, 0.061, 0.46, gold);
    ball(sleigh, 0, 0.19, z, 1.22, 0.34, 0.22, scarlet);
    line(
      sleigh,
      [
        [-1.29, 1.04, z],
        [-0.93, 0.74, z * 1.11],
        [-0.49, 0.5, z * 1.32],
        [0.52, 0.47, z * 1.32],
        [1.23, 0.65, z],
      ],
      0.075,
      trim,
    );
    ball(sleigh, 0, 0.18, s * 0.71, 0.14, 0.14, 0.045, trim);
  }

  const sack = group(sleigh, sackX, 0.96);
  sack.rotation.z = 0.13;
  ball(sack, 0, 0, 0, 0.59, 0.67, 0.63, "#b47339");
  ball(sack, 0, 0.53, 0, 0.34, 0.095, 0.37, trim);
  for (const s of [-1, 1])
    ball(sack, s * 0.13, 0.68, 0, 0.24, 0.135, 0.4, "#cb8544").rotation.z =
      s * 0.45;
  present(group(sack, 0, 0.64, 0.12), 0, 0, 0.42, "#188077", trim, 0.33);
  present(group(sack, -0.14, 0.72, -0.18), 0, 0, 0.32, red, snow, -0.47);

  // Santa sits back into the seat, his knees tucked behind the curved prow.
  ball(sleigh, 0.24, 0.86, 0, 0.54, 0.65, 0.52, scarlet).rotation.z = 0.23;
  ball(sleigh, 0.25, 0.68, 0, 0.54, 0.125, 0.53, eyes);
  block(sleigh, 0.79, 0.69, 0, 0.05, 0.16, 0.21, trim);
  ball(sleigh, 0.23, 1.61, 0, 0.44, 0.44, 0.43, "#ffc193");
  ball(sleigh, 0.45, 1.36, 0, 0.375, 0.43, 0.435, snow);
  ball(sleigh, 0.71, 1.62, 0, 0.11, 0.093, 0.124, "#ef906b");
  for (const s of [-1, 1]) {
    ball(sleigh, 0.71, 0.51, s * 0.24, 0.32, 0.24, 0.19, scarlet);
    ball(sleigh, 0.6, 1.72, s * 0.22, 0.046, 0.057, 0.05, eyes);
    ball(sleigh, 0.67, 1.49, s * 0.17, 0.14, 0.09, 0.21, snow).rotation.x =
      s * 0.32;
    line(
      sleigh,
      [
        [0.19, 1.19, s * 0.36],
        [0.55, 0.97, s * 0.52],
        [0.88, 1.12, s * 0.48],
      ],
      0.16,
      scarlet,
    );
    ball(sleigh, 0.84, 1.1, s * 0.49, 0.1, 0.18, 0.18, snow).rotation.z = 0.51;
    ball(sleigh, 1, 1.18, s * 0.47, 0.17, 0.16, 0.16, mittens);
    line(
      rear,
      [
        [1, 1.18, s * 0.47],
        [2.04, 0.71, s * 0.49],
        [3.33, 0.92, s * 0.29],
      ],
      0.029,
      trim,
    );
    line(
      lead,
      [
        [3.33, 0.92, s * 0.29],
        [4.37, 0.81, s * 0.43],
        [5.59, 1.18, s * 0.29],
      ],
      0.029,
      trim,
    );
  }
  ball(sleigh, 0.21, 1.9, 0, 0.49, 0.127, 0.49, snow);
  ball(sleigh, 0.14, 2.06, 0, 0.411, 0.32, 0.418, scarlet);
  ball(sleigh, -0.15, 2.18, 0, 0.38, 0.17, 0.21, scarlet).rotation.z = 0.32;
  ball(sleigh, -0.49, 2.03, 0, 0.154, 0.154, 0.154, snow);

  const coat = "#b96737";
  for (const x of [2.79, 5.05]) {
    const deer = group(x === 2.79 ? rear : lead, x, x === 2.79 ? 0.56 : 0.82);
    ball(deer, 0, 0, 0, 0.75, 0.37, 0.36, coat);
    ball(deer, -0.68, 0.23, 0, 0.2, 0.11, 0.13, snow);
    ball(deer, 0.52, 0.32, 0, 0.26, 0.59, 0.25, coat).rotation.z = -0.38;
    ball(deer, 0.82, 0.77, 0, 0.43, 0.27, 0.29, coat);
    ball(deer, 1.08, 0.73, 0, 0.22, 0.16, 0.22, "#ffc487");
    ball(deer, 1.27, 0.8, 0, 0.118, 0.118, 0.118, x === 5.05 ? scarlet : eyes);
    for (const s of [-1, 1]) {
      const z = s * 0.2;
      ball(deer, 0.91, 0.86, s * 0.263, 0.053, 0.062, 0.055, eyes);
      ball(deer, 0.63, 0.88, s * 0.31, 0.124, 0.079, 0.17, coat).rotation.x =
        -s * 0.42;
      line(
        deer,
        [
          [0.7, 0.91, z],
          [0.44, 1.25, z * 1.6],
          [0.21, 1.48, z * 2],
        ],
        0.055,
        eyes,
      );
      line(
        deer,
        [
          [0.43, 1.23, z * 1.6],
          [0.48, 1.6, z * 2],
        ],
        0.046,
        eyes,
      );
      for (const d of [-1, 1]) {
        const foot = d * (0.84 + s * 0.13),
          height = -0.53 + s * 0.14;
        line(
          deer,
          [
            [d * 0.37, 0, z],
            [d * 0.63, -0.34, z],
            [foot, height, z],
          ],
          0.082,
          coat,
        );
        ball(deer, foot, height, z, 0.11, 0.09, 0.09, eyes);
      }
    }
    cyl(deer, 0.54, 0.36, 0, 0.3, 0.3, 0.14, scarlet).rotation.z = -0.38;
    ball(deer, 0.8, 0.22, 0, 0.105, 0.105, 0.105, trim);
  }
  for (const part of [lead, rear, sleigh]) bake(part);
  team.traverse((o) => (o.castShadow = o.receiveShadow = false));
  return { lead, rear, sleigh };
}

const circuit = 26;
const lifetime = 2.25; // The last flecks linger just outside the cloud.
function positionAt(p: T.Vector3, t: number) {
  const a = TAU * ((t - 3.4) / circuit);
  const climb = 2.9 * T.MathUtils.smoothstep(t, circuit - 6, circuit - 0.45);
  p.set(15.8 * Math.sin(a), 14.1 + Math.sin(a * 2) + climb, 15.8 * Math.cos(a));
  return a;
}

// The opaque center completely encloses each rigid assembly before it
// stops rendering. The puffs sit in world space, independent of the camera.
function exitCloud(scene: T.Scene) {
  const bank = group(scene);
  bank.name = "Sleigh cloud";
  const a = positionAt(bank.position, circuit);
  bank.rotation.y = a;
  bank.translateY(1.16);
  bank.translateZ(0.54);
  const sphere = new T.SphereGeometry(1, 32, 22);
  const puff = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: string,
  ) => {
    const cloud = shape(bank, sphere, tint, x, y, z);
    cloud.scale.set(w, h, d);
  };
  puff(0, 0, 0, 3.28, 2.82, 2.54, "#e3e5fc");
  puff(-2.25, -0.54, -0.08, 1.86, 1.62, 1.84, "#d5dff6");
  puff(2.08, -0.48, 0.15, 2.19, 1.94, 2.06, "#e5eafa");
  puff(3.55, -0.88, 0, 1.43, 1.15, 1.42, "#c6d4ed");
  puff(0.65, -0.95, 1.31, 1.76, 1.32, 1.59, "#f4f5ff");
  puff(-0.74, -0.94, -1.39, 1.95, 1.36, 1.54, "#ccd9ef");
  puff(0.41, 1.24, -0.17, 1.89, 1.82, 1.79, "#f2efff");
  bake(bank);
  bank.traverse((o) => (o.castShadow = o.receiveShadow = false));
  bank.visible = false;
  return (age: number) => {
    const scale =
      T.MathUtils.smoothstep(age, circuit - 6.2, circuit - 3.4) *
      (1 - T.MathUtils.smoothstep(age, circuit + 0.32, circuit + 2));
    bank.visible = scale > 0;
    bank.scale.setScalar(scale);
  };
}

function stardust(scene: T.Scene) {
  // A single draw call for all the sparks. Sample the same circular path at
  // each particle's birth time so the trail follows the bend even at low FPS.
  const count = 22;
  const geo = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const energy = new T.BufferAttribute(new Float32Array(count), 1);
  geo.setAttribute("position", positions);
  geo.setAttribute("energy", energy);
  const trail = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      attribute float energy;
      varying float brightness;
      void main() {
        vec4 pos = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * pos;
        gl_PointSize = clamp(450. / -pos.z, 4., 19.) * (.42 + energy);
        brightness = energy;
      }`,
      fragmentShader: `
      varying float brightness;
      void main() {
        vec2 q = abs(gl_PointCoord - .5) * 2.;
        float glow = max(0., 1. - length(q));
        float star = max(0., 1. - 5. * q.x * q.y - length(q));
        gl_FragColor = vec4(1., .68, .21, (glow * glow + star) * brightness);
      }`,
    }),
  );
  trail.frustumCulled = false;
  trail.visible = false;
  scene.add(trail);
  const p = new T.Vector3();
  return (age: number) => {
    trail.visible = age > 0 && age < circuit + lifetime;
    if (!trail.visible) return;
    for (let i = 0; i < count; i++) {
      const life = (age + (i * lifetime) / count) % lifetime;
      const birth = age - life;
      const a = positionAt(p, birth - 0.36);
      const spread = (0.24 + 0.36 * life) * Math.sin(17 * i);
      positions.setXYZ(
        i,
        p.x + spread * Math.sin(a),
        p.y + 0.62 + Math.cos(i * 8) * 0.48 - 0.32 * life,
        p.z + spread * Math.cos(a),
      );
      const fade = T.MathUtils.smoothstep(
        Math.min(birth, circuit - birth),
        0,
        0.8,
      );
      energy.setX(
        i,
        fade *
          (1 - life / lifetime) ** 1.4 *
          (0.76 + 0.24 * Math.sin(i * 10 + age * 6)),
      );
    }
    positions.needsUpdate = energy.needsUpdate = true;
  };
}

function parcels(scene: T.Scene, team: T.Group) {
  const gifts = ["#e33236", "#298b77", "#e9ab41"].map((color, i) => {
    const box = group(scene);
    box.name = "Flying parcel";
    present(group(box, 0, -0.32), 0, 0, 0.7, color, i === 2 ? red : snow, 0);
    bake(box);
    const mesh = box.children[0] as T.Mesh<
      T.BufferGeometry,
      T.MeshStandardMaterial
    >;
    mesh.castShadow = mesh.receiveShadow = false;
    const paint = mesh.material.clone();
    mesh.material = paint;
    paint.transparent = true;
    box.visible = false;
    return {
      box,
      paint,
      origin: new T.Vector3(),
      drift: new T.Vector3(),
      time: 2,
    };
  });
  return {
    release() {
      if (
        !team.visible ||
        team.userData.inactive ||
        gifts.some((gift) => gift.time < 1.5)
      )
        return false;
      gifts.forEach((gift, i) => {
        const { origin, drift } = gift;
        team.localToWorld(origin.set(sackX, 1.85, 0));
        drift
          .set(-1.9 + 0.54 * i, 0, (i - 1) * 1.13)
          .applyQuaternion(team.quaternion);
        gift.time = -i * 0.11;
      });
      return true;
    },
    update(dt: number) {
      for (const [i, gift] of gifts.entries()) {
        const { box, paint, origin, drift } = gift;
        gift.time += dt;
        const t = gift.time;
        box.visible = t >= 0 && t < 1.5;
        if (!box.visible) continue;
        box.position.copy(origin).addScaledVector(drift, t);
        box.position.y += (1.55 + i * 0.26) * t - 3 * t * t;
        box.rotation.set(1.7 * t, i + t, (i - 1.3) * 2 * t);
        box.scale.setScalar(T.MathUtils.smoothstep(t, 0, 0.18));
        paint.opacity = 1 - T.MathUtils.smoothstep(t, 0.87, 1.5);
      }
    },
  };
}

export function flyby(
  scene: T.Scene,
  play: (cue: "sleigh" | "release" | "chuckle") => void,
  random = Math.random,
) {
  const team = group(scene);
  const { lead, rear, sleigh } = sleighModel(team);
  const dust = stardust(scene);
  const drops = parcels(scene, team);
  const cloud = exitCloud(scene);
  let elapsed = -18;
  let laughed = false;
  team.visible = false;
  team.userData.action = {
    kind: "sleigh",
    activate() {
      if (!drops.release()) return;
      play("release");
      if (!laughed && random() < 0.45) {
        laughed = true;
        play("chuckle");
      }
    },
  };
  team.userData.hitHeight = 0.82;
  team.userData.hitRadius = 26;
  const ahead = new T.Vector3();
  return (dt: number) => {
    const old = elapsed;
    elapsed += dt;
    if (old < 0 && elapsed >= 0) {
      laughed = false;
      play("sleigh");
    }
    const age = elapsed - 0.6;
    if (age > circuit + lifetime) elapsed = -56 - random() * 28;
    cloud(age);
    // Each section reaches the same patch of cloud at a different time.
    lead.visible = age < circuit - 1.62;
    rear.visible = age < circuit - 0.81;
    sleigh.visible = age < circuit;
    team.visible = age > 0 && sleigh.visible;
    team.userData.inactive = age >= circuit - 0.52;
    if (team.visible) {
      const a = positionAt(team.position, age);
      positionAt(ahead, age + 0.02);
      const incline = Math.atan2(
        ahead.y - team.position.y,
        (15.8 * TAU * 0.02) / circuit,
      );
      team.rotation.set(-0.115, a, incline, "YXZ");
      team.scale.setScalar(1.26 * T.MathUtils.smoothstep(age, 0, 0.88));
    }
    dust(age);
    drops.update(dt);
  };
}

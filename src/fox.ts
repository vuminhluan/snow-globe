import * as T from "three";
import { bake, ball, group, shape, snow } from "./model.ts";
import { foxDen } from "./layout.ts";

const ginger = "#ed6b28",
  cream = "#fff0d3",
  ink = "#392635";
const { smoothstep: ease } = T.MathUtils;

// Pads follow a short curved path across the clearing.
function tracks(scene: T.Scene) {
  const trail = group(scene);
  trail.name = "Paw prints";
  const pad = new T.CircleGeometry(1, 16);
  // Each pad has a shallow basin with a fine lip rising a few millimetres
  // above the snow. Keep the floor just above the terrain to avoid z-fighting.
  const lip = new T.LatheGeometry(
    [
      new T.Vector2(1.18, 0),
      new T.Vector2(1.04, 0.012),
      new T.Vector2(0.98, 0.012),
      new T.Vector2(0.78, 0),
    ],
    16,
  );
  const steps = [
    [0, 0.05],
    [0.18, -0.18],
    [0.42, 0.14],
    [0.63, -0.09],
    [0.82, 0.15],
    [1, -0.12],
  ];
  for (const [i, [t, yaw]] of steps.entries()) {
    const x = foxDen[0] + 3.75 - 2.57 * t,
      z = foxDen[1] + 0.81 + 0.9 * (1 - t) ** 2 + (i % 2 ? 0.135 : -0.135);
    const step = group(trail, x, 0.005, z);
    step.rotation.y = Math.PI - 0.63 * (1 - t) + yaw;
    function imprint(dx: number, dz: number, w: number, d: number) {
      const oval = shape(step, pad, "#8296b7", dx, 0.001, dz);
      oval.rotation.x = -Math.PI / 2;
      oval.scale.set(w, d, 1);
      shape(step, lip, snow, dx, 0, dz).scale.set(w, 1, d);
    }
    imprint(-0.045, 0, 0.092, 0.106);
    for (let j = -1.5; j < 2; j++)
      imprint(0.115 - 0.023 * j * j, j * 0.077, 0.048, 0.034);
  }
  bake(trail);
  trail.children[0].castShadow = false;
}

function shrub(scene: T.Scene) {
  const bush = group(scene, foxDen[0], 0, foxDen[1]);
  bush.name = "Snowy shrub";
  bush.scale.set(1.36, 1.14, 1.22);
  return [-1, 1].map((s) => {
    const side = group(bush);
    ball(side, s * 0.19, 0.26, 0.09, 0.49, 0.28, 0.377, "#295043");
    ball(side, s * 0.41, 0.078, 0.3, 0.43, 0.11, 0.318, snow);
    for (let j = 0; j < 3; j++) {
      const x = s * (0.46 - j * 0.14),
        y = 0.29 + 0.164 * j,
        z = 0.18 - j * 0.04;
      const bough = group(side, x, y, z);
      bough.rotation.z = -s * 0.22;
      ball(bough, 0, 0, 0, 0.42, 0.19, 0.395, j % 2 ? "#275649" : "#326954");
      ball(bough, 0, 0.107, 0, 0.387, 0.127, 0.382, snow);
      for (const d of [-1, 1])
        ball(bough, 0.14 * d, 0.092, 0.205, 0.179, 0.104, 0.175, snow);
    }
    for (let j = 0; j < 3; j++)
      ball(
        side,
        s * (0.31 + 0.074 * j),
        0.4 - 0.052 * (j % 2),
        0.545,
        0.049,
        0.05,
        0.05,
        "#b4353d",
      );
    bake(side);
    return side;
  });
}

function foxHead(scene: T.Scene) {
  const head = group(scene, foxDen[0], 0, foxDen[1] - 0.13);
  head.name = "Fox head";
  head.visible = false;
  const face = group(head);
  const round = new T.SphereGeometry(1, 24, 16);
  shape(face, round, ginger, 0, -0.38, 0).scale.set(0.294, 0.385, 0.22);
  shape(face, round, cream, 0, -0.347, 0.123).scale.set(0.199, 0.222, 0.106);
  const skull = shape(face, round, ginger);
  skull.scale.set(0.427, 0.353, 0.346);
  const earShape = new T.LatheGeometry(
    [
      [0, 0],
      [0.18, 0],
      [0.169, 0.11],
      [0.107, 0.258],
      [0.047, 0.365],
      [0.025, 0.383],
      [0, 0.39],
    ].map(([r, y]) => new T.Vector2(r, y)),
    18,
  );
  const eyes = group(head, 0, 0.049, 0);
  for (const s of [-1, 1]) {
    const ear = group(face, s * 0.239, 0.174, -0.055);
    ear.rotation.z = -s * 0.236;
    shape(ear, earShape, ginger).scale.z = 0.63;
    shape(ear, earShape, ink, 0, 0.027, 0.062).scale.set(0.67, 0.747, 0.34);
    shape(ear, earShape, "#ffac85", 0, 0.04, 0.081).scale.set(0.5, 0.58, 0.27);
    const cheek = shape(face, round, cream, s * 0.215, -0.126, 0.181);
    cheek.scale.set(0.23, 0.129, 0.132);
    cheek.rotation.z = s * 0.373;
    ball(face, s * 0.237, -0.078, 0.313, 0.056, 0.028, 0.012, "#ffb399");
    ball(eyes, s * 0.151, 0, 0.327, 0.043, 0.06, 0.028, ink);
    ball(eyes, s * 0.151 - 0.011, 0.019, 0.352, 0.014, 0.016, 0.009, snow);
    ball(face, s * 0.159, 0.16, 0.284, 0.049, 0.016, 0.016, cream).rotation.z =
      -s * 0.19;
  }
  shape(face, round, cream, 0, -0.135, 0.276).scale.set(0.181, 0.144, 0.163);
  ball(face, 0, -0.074, 0.42, 0.077, 0.052, 0.046, ink);
  ball(face, -0.021, -0.056, 0.459, 0.023, 0.009, 0.006, "#bf9290");
  bake(face);
  bake(eyes);
  head.traverse((o) => (o.castShadow = false));
  return { head, eyes };
}

function brush(scene: T.Scene) {
  const tail = group(scene, foxDen[0] - 0.13, 0.42, foxDen[1] + 0.92);
  tail.rotation.y = 1.06;
  tail.scale.setScalar(1.35);
  tail.name = "Fox tail";
  // The brush curls upward at its tip, with a narrow cream band.
  const profile = [
    [0, -0.62],
    [0.106, -0.526],
    [0.145, -0.38],
    [0.187, -0.208],
    [0.207, -0.056],
    [0.203, 0.061],
    [0.181, 0.153],
    [0.143, 0.224],
    [0.102, 0.295],
    [0.047, 0.371],
    [0, 0.39],
  ].map(([r, y]) => new T.Vector2(r, y));
  for (const [from, to, color] of [
    [0, 7, ginger],
    [6, 8, cream],
    [7, 11, "#ff883c"],
  ] as const) {
    const tuft = new T.LatheGeometry(profile.slice(from, to), 20);
    const p = tuft.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setX(i, p.getX(i) + 1.23 * Math.max(0, p.getY(i)) ** 2);
    tuft.computeVertexNormals();
    shape(tail, tuft, color).rotation.z = Math.PI / 2;
  }
  bake(tail);
  return tail;
}

export function foxByCafe(scene: T.Scene, rustle: () => void) {
  tracks(scene);
  const sides = shrub(scene);
  const { head, eyes } = foxHead(scene);
  const tail = brush(scene);
  let age = Infinity;
  tail.userData.hitRadius = 29;
  tail.userData.hitHeight = 0;
  tail.userData.action = {
    kind: "fox",
    activate() {
      if (age < 2.5) return;
      age = 0;
      rustle();
    },
  };
  return (time: number, dt: number, visitor?: T.Vector3) => {
    age += dt;
    const peek = ease(age, 0.09, 0.66) * (1 - ease(age, 1.83, 2.43));
    const tilt = ease(age, 0.64, 1.07) * (1 - ease(age, 1.49, 1.91));
    tail.rotation.z = 0.038 * Math.sin(time * 2.23) - 0.18 * peek;
    head.visible = peek > 0;
    head.position.y = 0.11 + 1.2 * peek;
    if (head.visible) {
      const dx = visitor ? visitor.x - head.position.x : 0;
      const dz = visitor ? visitor.z - head.position.z : 1;
      const lift = visitor
        ? Math.atan2(visitor.y - head.position.y, Math.hypot(dx, dz))
        : 0.32;
      head.rotation.set(
        0.29 * (1 - peek) - Math.min(0.91, lift) * peek,
        Math.atan2(dx, dz) + 0.32 * (1 - peek),
        0.29 * tilt,
        "YXZ",
      );
    }
    eyes.scale.y = 0.12 + 0.88 * ease(Math.abs(age - 1.327), 0, 0.085);
    const part = ease(age, 0, 0.44) * (1 - ease(age, 2, 2.5));
    sides.forEach((branch, i) => {
      branch.rotation.z =
        (i ? -1 : 1) * part * (0.127 + 0.05 * Math.sin(time * 18 + i));
    });
  };
}

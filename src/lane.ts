import * as T from "three";
import {
  ball,
  bake,
  block,
  cyl,
  group,
  line,
  shape,
  snow,
  TAU,
} from "./model.ts";
import { gnome } from "./layout.ts";

const { smoothstep: ease } = T.MathUtils;
const berry = "#c13339",
  brass = "#dd9133",
  trim = "#ffdb83",
  spruce = "#244b49";

function turned(parent: T.Group, profile: number[][], color: string) {
  return shape(
    parent,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      32,
    ),
    color,
  );
}

export function hangingBell(
  tree: T.Group,
  ring: () => void,
  impact?: () => void,
) {
  // Nest the knot just under the middle whorl, inside the skirt of the fir.
  const branch = group(tree);
  branch.rotation.y = -0.33;
  const bank = group(branch, 0, 0.635, 0.396);
  bank.scale.setScalar(0.18);
  const cord = line(
    bank,
    [
      [0, 0.37, -0.65],
      [0, 0.12, -0.12],
      [0, 0, 0],
    ],
    0.027,
    "#793632",
  );
  const powder = ball(bank, 0, -0.55, 0, 0.74, 0.77, 0.72, snow);
  powder.castShadow = false;
  const hinge = group(bank);
  hinge.name = "Brass bell";
  const body = group(hinge, 0, -1.25, 0);
  turned(
    body,
    [
      [0.001, 0.78],
      [0.32, 0.42],
      [0.47, 0.23],
      [0.53, 0.22],
      [0.58, 0.26],
      [0.57, 0.32],
      [0.48, 0.39],
      [0.41, 0.56],
      [0.39, 0.78],
      [0.35, 0.94],
      [0.26, 1.045],
      [0.13, 1.1],
      [0.001, 1.12],
    ],
    brass,
  );
  for (const [y, r] of [
    [0.36, 0.536],
    [0.49, 0.437],
    [0.89, 0.37],
  ]) {
    shape(body, new T.TorusGeometry(r, 0.023, 8, 28), trim, 0, y).rotation.x =
      Math.PI / 2;
  }
  ball(body, 0, 0.21, 0, 0.145, 0.145, 0.145, "#7c4126");
  for (let j = 0; j < 10; j++) {
    const a = (j * TAU) / 10;
    const diamond = group(body, 0.4 * Math.sin(a), 0.68, 0.4 * Math.cos(a));
    diamond.rotation.y = a;
    block(diamond, 0, 0, 0, 0.098, 0.098, 0.028, trim).rotation.z = Math.PI / 4;
  }
  shape(body, new T.TorusGeometry(0.087, 0.037, 8, 20), brass, 0, 1.16, 0);
  bake(hinge);
  hinge.visible = false;
  const ribbon = group(bank, 0, 0.11, 0.35);
  ribbon.scale.setScalar(0.62);
  const scarlet = "#f03439";
  for (const side of [-1, 1]) {
    const loop = shape(
      ribbon,
      new T.TorusGeometry(0.225, 0.083, 10, 28),
      scarlet,
      side * 0.231,
      0.082,
      0,
    );
    loop.scale.y = 0.72;
    loop.rotation.z = side * 0.48;
    loop.rotation.y = -side * 0.3;
    ball(ribbon, side * 0.49, -0.44, 0.84, 0.087, 0.087, 0.087, berry);
    line(
      ribbon,
      [
        [0, 0, 0.04],
        [side * 0.18, -0.1, 0.25],
        [side * 0.28, -0.27, 0.41],
        [side * 0.47, -0.45, 0.63],
        [side * 0.49, -0.44, 0.84],
      ],
      0.087,
      berry,
    );
  }
  ball(ribbon, 0, 0, 0.08, 0.151, 0.15, 0.155, scarlet);
  bake(ribbon);
  let swing = Infinity;
  let rings: number[] = [];
  let falling = -1;
  const start = new T.Vector3();
  const drift = new T.Vector3();
  const restingHeight = 0.15;
  let duration = 0;

  hinge.userData.hitHeight = -0.63;
  hinge.userData.hitRadius = 26;
  hinge.userData.action = {
    kind: "bell",
    activate() {
      if (!hinge.visible || hinge.userData.inactive || swing <= 0.36) return;
      swing = 0;
      ring();
      const now = performance.now();
      rings = rings.filter((t) => now - t <= 5000);
      rings.push(now);
      if (rings.length === 5) {
        hinge.userData.inactive = true;
        falling = 0;
      }
    },
  };
  return (dt: number, cleared: boolean) => {
    if (cleared && !hinge.visible) {
      powder.visible = false;
      hinge.visible = true;
      ribbon.position.z = 0.08;
    }
    if (falling >= 0) {
      const slip = 0.16;
      const before = falling;
      falling += dt;
      if (before < slip) {
        const t = ease(falling, 0, slip);
        hinge.position.y = -0.2 * t;
        hinge.rotation.z = 0.34 * t;
        cord.scale.y = 1 - t;
        ribbon.rotation.z = t * 0.55;
        if (falling < slip) return;
        cord.visible = false;
        // Detach in world space so subsequent sways cannot move the fallen bell.
        tree.parent!.attach(hinge);
        start.copy(hinge.position);
        drift
          .subVectors(start, tree.position)
          .setY(0)
          .normalize()
          .multiplyScalar(0.57);
        duration = Math.sqrt((2 * (start.y - restingHeight)) / 9.81);
      }
      const t = Math.min(1, (falling - slip) / duration);
      hinge.position.copy(start).addScaledVector(drift, t);
      hinge.position.y = T.MathUtils.lerp(start.y, restingHeight, t * t);
      hinge.rotation.set(
        0,
        branch.rotation.y,
        0.34 + (Math.PI / 2 - 0.34) * t,
        "YXZ",
      );
      if (t >= 1) {
        falling = -1;
        swing = Infinity;
        impact?.();
      }
      return;
    }
    if (swing < 2.2) {
      swing += dt;
      const angle =
        0.59 *
        Math.sin(swing * 12.6) *
        Math.exp(-1.82 * swing) *
        (1 - ease(swing, 1.7, 2.2));
      hinge.rotation.z = angle;
      ribbon.rotation.z = angle * 0.39;
    }
  };
}

function lanternFrame() {
  const frame = new T.Group();
  turned(
    frame,
    [
      [0.01, 0.015],
      [0.368, 0.015],
      [0.409, 0.069],
      [0.409, 0.16],
      [0.36, 0.23],
      [0.31, 0.237],
      [0.307, 0.31],
      [0.01, 0.31],
    ],
    spruce,
  );
  cyl(frame, 0, 0.26, 0, 0.358, 0.359, 0.065, brass, 28);
  for (let j = 0; j < 4; j++) {
    const side = group(frame);
    side.rotation.y = Math.PI * (0.25 + j * 0.5);
    cyl(side, 0, 0.637, 0.324, 0.034, 0.04, 0.72, spruce);
    ball(side, 0, 0.965, 0.314, 0.053, 0.067, 0.053, trim);
  }
  turned(
    frame,
    [
      [0.001, 0.924],
      [0.4, 0.924],
      [0.444, 0.975],
      [0.439, 1.05],
      [0.29, 1.135],
      [0.205, 1.265],
      [0.184, 1.28],
      [0, 1.28],
    ],
    berry,
  );
  shape(
    frame,
    new T.TorusGeometry(0.44, 0.024, 7, 28),
    brass,
    0,
    0.99,
  ).rotation.x = Math.PI / 2;
  ball(frame, -0.08, 1.143, -0.045, 0.318, 0.147, 0.336, snow);
  cyl(frame, 0, 1.292, 0, 0.128, 0.136, 0.091, brass);
  shape(frame, new T.TorusGeometry(0.179, 0.042, 9, 25), spruce, 0, 1.484);
  return frame;
}

export function gardenKeeper(scene: T.Scene) {
  const bank = group(scene, gnome[0], 0, gnome[1]);
  bank.name = "Garden keeper";
  bank.rotation.y = -1.08;
  const statue = group(bank);
  const stone = "#778796",
    beard = "#f4eee3";
  cyl(statue, 0, 0.09, 0, 0.42, 0.46, 0.18, "#66687a");
  ball(statue, 0, 0.49, 0, 0.38, 0.42, 0.31, stone);
  ball(statue, 0, 0.96, 0, 0.315, 0.32, 0.29, "#cda78c");
  ball(statue, 0, 0.81, 0.18, 0.32, 0.26, 0.21, beard);
  for (let j = -2; j <= 2; j++)
    ball(
      statue,
      j * 0.103,
      0.8,
      0.26,
      0.101,
      0.32 - j * j * 0.022,
      0.131,
      beard,
    );
  for (const side of [-1, 1]) {
    ball(statue, side * 0.17, 0.215, 0.16, 0.16, 0.105, 0.2, spruce);
    ball(statue, side * 0.115, 1.015, 0.272, 0.028, 0.04, 0.025, "#343444");
    ball(statue, side * 0.31, 0.63, 0.24, 0.116, 0.17, 0.16, stone);
    ball(statue, side * 0.18, 0.58, 0.41, 0.102, 0.098, 0.095, "#cda78c");
  }
  ball(statue, 0, 0.925, 0.37, 0.107, 0.091, 0.098, "#d18b74");
  const hat = turned(
    statue,
    [
      [0, 1.07],
      [0.375, 1.07],
      [0.37, 1.17],
      [0.24, 1.42],
      [0.073, 1.79],
      [0, 1.87],
    ],
    "#d12a35",
  );
  hat.rotation.z = -0.065;
  hat.position.x = -0.07;
  const lantern = lanternFrame();
  lantern.scale.setScalar(0.315);
  lantern.position.set(0, 0.31, 0.49);
  ball(lantern, 0, 0.61, 0, 0.33, 0.45, 0.33, "#a9b8b9");
  statue.add(lantern);
  bake(statue);
  const halves = [-1, 1].map((side) => {
    const mound = group(bank);
    ball(mound, side * 0.19, 0.04, 0.08, 0.68, 1.56, 0.87, snow);
    ball(mound, side * 0.49, 0.05, 0.26, 0.49, 0.69, 0.56, snow);
    bake(mound);
    mound.traverse((o) => (o.castShadow = false));
    return mound;
  });
  let age = -1;
  bank.userData.hitHeight = 1.49;
  bank.userData.hitRadius = 26;
  bank.userData.action = {
    kind: "gnome",
    activate() {
      if (age >= 0) return;
      age = 0;
      bank.userData.inactive = true;
    },
  };
  return (_: number, dt: number) => {
    if (age < 0 || age >= 0.94) return;
    age += dt;
    halves.forEach((half, i) => {
      const t = ease(age, i * 0.08, 0.86 + i * 0.08);
      half.position.x = (i ? 1 : -1) * 0.58 * t;
      half.scale.set(1 - 0.48 * t, 1 - 0.87 * t, 1 - 0.31 * t);
    });
  };
}

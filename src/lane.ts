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
import { bellDrift, lanterns } from "./layout.ts";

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

export function hiddenBell(scene: T.Scene, ring: () => void) {
  const [x, z] = bellDrift;
  const bank = group(scene, x, 0, z);
  bank.name = "Ribbon in snow";
  bank.rotation.y = 0.27;
  const crown = shape(bank, new T.SphereGeometry(1, 28, 18), snow, 0, 0.015, 0);
  crown.scale.set(1.02, 1.33, 0.86);
  crown.castShadow = false;
  const cover = [-1, 1].map((s) => {
    const half = group(bank, s * 0.26, 0, 0);
    ball(half, 0, 0.025, 0, 0.71, 0.73, 0.78, snow);
    ball(half, s * 0.44, 0.02, 0.13, 0.44, 0.57, 0.61, snow);
    ball(half, s * 0.23, 0.04, 0.48, 0.51, 0.46, 0.53, snow);
    bake(half);
    half.traverse((o) => (o.castShadow = false));
    return half;
  });
  const hinge = group(bank, 0, 1.32, 0);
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
  const ribbon = group(bank, 0, 1.42, 0.04);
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
  let reveal = Infinity,
    swing = Infinity;
  bank.userData.hitHeight = 1.17;
  bank.userData.hitRadius = 26;
  bank.userData.action = {
    kind: "bell",
    activate() {
      if (!hinge.visible) {
        hinge.visible = true;
        reveal = 0;
        bank.userData.hitHeight = 0.84;
      } else if (swing > 0.36) {
        swing = 0;
        ring();
      }
    },
  };
  return (_: number, dt: number) => {
    if (reveal < 1) {
      reveal += dt;
      const t = ease(reveal, 0, 0.86);
      crown.scale.y = 1.33 * (1 - t);
      crown.visible = t < 1;
      cover.forEach((half, i) => {
        half.position.x = (i ? 1 : -1) * (0.26 + 0.49 * t);
        half.scale.set(1 - 0.34 * t, 1 - 0.72 * t, 1 - 0.17 * t);
      });
      hinge.position.y = 1.32 - 0.14 * t;
      ribbon.position.y =
        hinge.position.y + 0.1 - 0.13 * t + 0.085 * Math.sin(t * Math.PI);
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
  bake(frame);
  return frame;
}

export function lightLane(scene: T.Scene, glow: T.Texture) {
  const frame = lanternFrame();
  // A feathered patch of light follows the ground. Keeping the gradient
  // translucent lets the stones and painted lane show through.
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const tint = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  tint.addColorStop(0, "#fff0a6e6");
  tint.addColorStop(0.37, "#ffbd548c");
  tint.addColorStop(0.72, "#ffa6473d");
  tint.addColorStop(1, "#ff952000");
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 128, 128);
  const warmth = new T.CanvasTexture(c);
  warmth.colorSpace = T.SRGBColorSpace;
  const lights = lanterns.map(([x, z], i) => {
    const lamp = group(scene, x, 0, z);
    lamp.name = "Lane lantern " + (i + 1);
    lamp.add(frame.clone());
    const glass = new T.MeshStandardMaterial({
      color: "#65878d",
      roughness: 0.35,
      emissive: "#ff8d22",
      emissiveIntensity: 0,
    });
    const globe = shape(
      lamp,
      new T.SphereGeometry(1, 20, 15),
      glass,
      0,
      0.621,
      0,
    );
    globe.scale.set(0.338, 0.471, 0.338);
    const shine = group(lamp);
    shine.visible = false;
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        color: "#ffcc6c",
        toneMapped: false,
      }),
    );
    halo.position.y = 0.66;
    halo.scale.setScalar(2.8);
    shine.add(halo);
    const pool = shape(
      shine,
      new T.PlaneGeometry(6.6, 6.6),
      new T.MeshBasicMaterial({
        map: warmth,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetUnits: -1,
        toneMapped: false,
      }),
      -0.52,
      0.014,
      0,
    );
    pool.rotation.x = -Math.PI / 2;
    pool.castShadow = false;
    let age = 0;
    lamp.userData.hitRadius = 23;
    lamp.userData.hitHeight = 0.73;
    lamp.userData.action = {
      kind: "lantern",
      activate() {
        shine.visible = true;
        lamp.userData.inactive = true;
        glass.color.set("#ffce62");
      },
    };
    return (dt: number) => {
      if (!shine.visible) return;
      age += dt;
      const lit = ease(age, 0, 0.36);
      glass.emissiveIntensity = lit * (1.64 + 0.14 * Math.sin(age * 4.8 + i));
      halo.material.opacity = 0.79 * lit;
      pool.material.opacity = 0.94 * lit;
    };
  });
  return (_: number, dt: number) => {
    for (const light of lights) light(dt);
  };
}

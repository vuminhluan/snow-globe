import * as T from "three";
import {
  ball,
  bake,
  block,
  glowMap,
  gold,
  group,
  red,
  shape,
  snow,
  starShape,
} from "./model.ts";

const { smoothstep: ease } = T.MathUtils;
function pulse(t: number, start: number, end: number) {
  return t >= end ? 0 : Math.sin(Math.PI * ease(t, start, end));
}

function parcel(
  parent: T.Object3D,
  name: string,
  x: number,
  z: number,
  size: number,
  wrap: string,
  ribbon: string,
) {
  const box = group(parent, x, 0, z);
  box.name = "gift-" + name;
  box.scale.setScalar(size);
  const base = group(box);
  base.name = box.name + "-base";
  const lid = group(box, 0, 0.68);
  lid.name = box.name + "-lid";

  // Shallow trays made of four folded walls each. Keep the ribbons on the
  // outside so the lining is uninterrupted when looking down into a box.
  block(base, 0, 0.038, 0, 1, 0.076, 1, wrap);
  block(base, 0, 0.088, 0, 0.91, 0.028, 0.91, "#cfab83");
  for (let i = 0; i < 4; i++) {
    const wall = group(base);
    const lip = group(lid);
    wall.rotation.y = lip.rotation.y = (i * Math.PI) / 2;
    const span = i % 2 ? 0.91 : 1;
    block(wall, 0, 0.41, 0.476, span, 0.74, 0.048, wrap);
    block(wall, 0, 0.395, 0.497, 0.16, 0.75, 0.018, ribbon);
    // The lining turns over at the rim, with a deeper tone in the corners.
    block(
      wall,
      0,
      0.43,
      0.449,
      0.902,
      0.68,
      0.016,
      i % 2 ? "#916046" : "#ad7955",
    );
    block(wall, 0, 0.734, 0.438, 0.899, 0.073, 0.021, "#ffdfa7");
    block(lip, 0, 0.073, 0.536, span + 0.11, 0.146, 0.04, wrap);
    block(lip, 0, 0.08, 0.553, 0.16, 0.16, 0.02, ribbon);
  }
  bake(base);

  block(lid, 0, 0.164, 0, 1.11, 0.078, 1.11, wrap);
  block(lid, 0, 0.118, 0, 1.018, 0.02, 1.018, "#ffe0a8");
  block(lid, 0, 0.198, 0, 1.12, 0.022, 0.16, ribbon);
  block(lid, 0, 0.201, 0, 0.16, 0.022, 1.12, ribbon);
  for (const side of [-1, 1]) {
    const bow = shape(
      lid,
      new T.TorusGeometry(0.168, 0.041, 6, 16),
      ribbon,
      side * 0.155,
      0.31,
      0,
    );
    bow.scale.y = 0.56;
    bow.rotation.z = side * 0.43;
  }
  ball(lid, 0, 0.27, 0, 0.085, 0.092, 0.092, ribbon);
  bake(lid);
  // The village bakes its shadows at load. Avoid leaving a lid-shaped shadow
  // across the open tray after the lid moves away.
  lid.children[0].castShadow = false;
  const toy = group(box);
  toy.name = box.name + "-toy";
  toy.visible = false;
  return { box, lid, toy };
}

function biscuit(toy: T.Group) {
  const dough = "#c06c37",
    icing = "#fff4db";
  ball(toy, 0, 0.44, 0, 0.21, 0.31, 0.09, dough);
  ball(toy, 0, 0.85, 0, 0.27, 0.26, 0.1, dough);
  for (const s of [-1, 1]) {
    ball(toy, 0.28 * s, 0.54, 0, 0.234, 0.093, 0.087, dough).rotation.z =
      s * 0.42;
    ball(toy, 0.145 * s, 0.16, 0, 0.103, 0.207, 0.085, dough).rotation.z =
      s * 0.42;
    ball(toy, s * 0.095, 0.89, 0.096, 0.03, 0.035, 0.018, icing);
    ball(toy, s * 0.35, 0.57, 0.01, 0.024, 0.095, 0.09, icing).rotation.z =
      s * 0.42;
    ball(toy, s * 0.155, 0.12, 0.012, 0.11, 0.024, 0.08, icing).rotation.z =
      s * 0.42;
  }
  for (let i = -2; i <= 2; i++)
    ball(
      toy,
      0.041 * i,
      0.754 + 0.01 * i * i,
      0.095,
      0.024,
      0.018,
      0.016,
      icing,
    );
  for (const y of [0.36, 0.51])
    ball(toy, 0, y, 0.09, 0.045, 0.045, 0.023, y > 0.4 ? red : "#58a388");
  bake(toy);
}

export function surprises(scene: T.Scene, onStar?: () => void) {
  // Extend the snowy patch just over the front edge of the tree skirt.
  const drift = group(scene);
  ball(drift, 0, -0.048, 4.19, 2.5, 0.085, 1.16, snow);
  for (const side of [-1, 1])
    ball(drift, side * 1.51, -0.037, 4.15, 0.88, 0.077, 0.97, snow);
  bake(drift);
  const row = [
    parcel(scene, "star", -1.47, 3.3, 0.7, "#307769", "#ffe5ae"),
    parcel(scene, "first", -0.7, 3.59, 0.57, "#bd4246", gold),
    parcel(scene, "second", 0, 3.61, 0.57, "#e5af53", red),
    parcel(scene, "bird", 0.7, 3.59, 0.57, "#468494", "#ffe8bd"),
    parcel(scene, "gingerbread", 1.47, 3.3, 0.7, "#ad3650", "#f8c65f"),
  ];
  const [star, first, second, last, cookie] = row;
  const paper = new T.MeshStandardMaterial({
    color: "#ffd16a",
    emissive: "#ff9b28",
  });
  starShape(star.toy, 0, 0.61, 0, 0.57, paper);
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: glowMap(),
      color: "#ffac36",
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      blending: T.AdditiveBlending,
    }),
  );
  glow.position.set(0, 0.58, 0.21);
  glow.scale.setScalar(3.4);
  star.toy.add(glow);
  biscuit(cookie.toy);
  const bird = last.toy;
  ball(bird, 0, 0.29, 0, 0.39, 0.27, 0.23, "#b86c41");
  ball(bird, -0.218, 0.52, 0.01, 0.214, 0.212, 0.205, "#df975b");
  ball(bird, 0.066, 0.31, 0.19, 0.235, 0.114, 0.071, "#7b432c").rotation.z =
    0.29;
  ball(bird, 0.345, 0.41, 0, 0.23, 0.076, 0.09, "#76412a").rotation.z = 0.54;
  ball(bird, -0.423, 0.5, 0, 0.116, 0.049, 0.06, gold);
  ball(bird, -0.284, 0.57, 0.201, 0.036, 0.036, 0.022, "#392727");
  bake(bird);
  const clocks = [star, first, cookie].map(({ box }) => {
    const timer = { t: Infinity };
    box.userData.hitRadius = 25;
    box.userData.hitHeight = 0.51;
    box.userData.action = {
      kind: "gift",
      activate() {
        if (box.userData.inactive) return;
        box.userData.inactive = true;
        timer.t = 0;
      },
    };
    return timer;
  });
  // Detach each lid vertically before carrying it over the front rim.
  // Landing points in world space keep all three flight paths separate.
  function open(
    item: typeof star,
    t: number,
    x: number,
    z: number,
    yaw: number,
  ) {
    const { box, lid, toy } = item;
    const slide = ease(t, 0.24, 0.78);
    const across = item === last ? ease(t, 0.24, 0.54) : ease(t, 0.6, 0.94);
    const lift = ease(t, 0, 0.33);
    const drop = ease(t, 0.7, 1.12);
    const hop = pulse(t, 1.12, 1.33);
    const tilt = pulse(t, 0.26, 0.98);
    const size = box.scale.x;
    const height = 0.68 + (item === last ? 1.03 : 0.8) * lift;
    lid.position.set(
      (across * (x - box.position.x)) / size,
      T.MathUtils.lerp(height, 0.01 / size, drop) + 0.062 * hop,
      (slide * (z - box.position.z)) / size,
    );
    lid.rotation.set(-0.81 * tilt, yaw * across, yaw * tilt * 0.38);
    const amount = ease(t, 0.6, 1.04) * (1 - ease(t, 3.1, 3.64));
    toy.visible = amount > 0;
    toy.scale.setScalar(amount);
    toy.position.y = 0.24 + amount * 0.55;
    return amount;
  }
  return (_: number, dt: number) => {
    for (const timer of clocks) timer.t += dt;
    const a = clocks[0].t,
      b = clocks[1].t,
      c = clocks[2].t;
    if (a !== Infinity) {
      if (a >= 1.04 && a - dt < 1.04) onStar?.();
      if (a >= 4) clocks[0].t = Infinity;
      const v = open(star, a, -1.14, 4.47, 0.15);
      star.toy.scale.x = v * (0.04 + 0.96 * ease(a, 0.88, 1.54));
      star.toy.rotation.y = 0.25 * Math.sin(a * 4);
      glow.material.opacity = v * 0.8;
      paper.emissiveIntensity = v * (1.35 + 0.4 * Math.sin(a * 5));
    }
    if (b !== Infinity) {
      if (b >= 4.65) clocks[1].t = Infinity;
      for (const [i, { box }] of [first, second].entries()) {
        const t = b - 0.31 * i;
        const nudge = ease(t, 0.11, 0.31) * (1 - ease(t, 0.31, 0.5));
        box.rotation.z = 0.043 * pulse(t, 0, 0.23) - 0.105 * nudge;
        box.position.y = box.scale.x * 0.5 * Math.abs(Math.sin(box.rotation.z));
      }
      open(last, b - 0.62, -0.01, 4.62, -0.19);
      bird.rotation.y = 0.32 * Math.sin(b * 6);
    }
    if (c !== Infinity) {
      if (c >= 4) clocks[2].t = Infinity;
      const rise = open(cookie, c, 1.14, 4.47, -0.12);
      const dance = rise * (1 - ease(c, 2, 2.42));
      cookie.toy.rotation.z = 0.31 * Math.sin(c * 11) * dance;
      cookie.toy.position.y +=
        (0.12 + 0.23 * Math.abs(Math.sin(c * 11))) * dance;
      cookie.toy.rotation.x =
        0.98 * ease(c, 2.33, 2.67) * (1 - ease(c, 2.71, 3.11));
    }
  };
}

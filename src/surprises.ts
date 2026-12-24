import * as T from "three";
import {
  ball,
  bake,
  block,
  cyl,
  glowMap,
  gold,
  group,
  red,
  shape,
  snow,
  starShape,
  TAU,
} from "./model.ts";

const { smoothstep: ease } = T.MathUtils;

function parcel(
  parent: T.Object3D,
  x: number,
  z: number,
  size: number,
  wrap: string,
  ribbon: string,
) {
  const box = group(parent, x, 0, z);
  box.scale.setScalar(size);
  const base = group(box);
  block(base, 0, 0.39, 0, 1, 0.78, 1, wrap, 0.07);
  block(base, 0, 0.39, 0, 0.16, 0.78, 1.01, ribbon);
  block(base, 0, 0.39, 0, 1.01, 0.78, 0.16, ribbon);
  block(base, 0, 0.78, 0, 0.91, 0.02, 0.91, "#5d3231");
  bake(base);
  const lid = group(box, 0, 0.78, -0.52);
  block(lid, 0, 0.1, 0.52, 1.08, 0.2, 1.06, wrap, 0.05);
  block(lid, 0, 0.1, 0.52, 1.09, 0.21, 0.16, ribbon);
  block(lid, 0, 0.1, 0.52, 0.16, 0.21, 1.07, ribbon);
  for (const side of [-1, 1]) {
    const bow = shape(
      lid,
      new T.TorusGeometry(0.168, 0.041, 6, 16),
      ribbon,
      side * 0.155,
      0.31,
      0.52,
    );
    bow.scale.y = 0.56;
    bow.rotation.z = side * 0.43;
  }
  ball(lid, 0, 0.27, 0.52, 0.085, 0.092, 0.092, ribbon);
  bake(lid);
  const toy = group(box, 0, 0.79);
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

export function surprises(scene: T.Scene) {
  const row = [
    parcel(scene, -1.47, 3.3, 0.7, "#307769", "#ffe5ae"),
    parcel(scene, -0.63, 3.59, 0.57, "#bd4246", gold),
    parcel(scene, 0, 3.61, 0.57, "#e5af53", red),
    parcel(scene, 0.63, 3.59, 0.57, "#468494", "#ffe8bd"),
    parcel(scene, 1.47, 3.3, 0.7, "#ad3650", "#f8c65f"),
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
        if (timer.t === Infinity) timer.t = 0;
      },
    };
    return timer;
  });
  function open(item: typeof star, t: number, angle: number) {
    const amount = ease(t, 0, 0.45) * (1 - ease(t, 3.37, 3.85));
    item.lid.rotation.x = -amount * angle;
    const lift = ease(t, 0.16, 0.67) * (1 - ease(t, 3.1, 3.6));
    item.toy.visible = lift > 0;
    item.toy.scale.setScalar(lift);
    return lift;
  }
  return (_: number, dt: number) => {
    for (const timer of clocks) timer.t += dt;
    const a = clocks[0].t,
      b = clocks[1].t,
      c = clocks[2].t;
    if (a !== Infinity) {
      if (a >= 4) clocks[0].t = Infinity;
      const v = open(star, a, 1.87);
      star.toy.scale.x = v * (0.04 + 0.96 * ease(a, 0.44, 1.17));
      star.toy.rotation.y = 0.25 * Math.sin(a * 4);
      glow.material.opacity = v * 0.8;
      paper.emissiveIntensity = v * (1.35 + 0.4 * Math.sin(a * 5));
    }
    if (b !== Infinity) {
      if (b >= 4.65) clocks[1].t = Infinity;
      for (const [i, { box }] of [first, second, last].entries()) {
        const t = b - 0.31 * i;
        const nudge = ease(t, 0.08, 0.32) * (1 - ease(t, 0.32, 0.64));
        box.rotation.z =
          0.1 * Math.sin(ease(t, 0, 0.34) * Math.PI * 2) - 0.16 * nudge;
      }
      open(last, b - 0.62, 1.13);
      bird.rotation.y = 0.32 * Math.sin(b * 6);
    }
    if (c !== Infinity) {
      if (c >= 4) clocks[2].t = Infinity;
      const rise = open(cookie, c, 1.94);
      const dance = rise * (1 - ease(c, 2, 2.42));
      cookie.toy.rotation.z = 0.31 * Math.sin(c * 11) * dance;
      cookie.toy.position.y =
        0.79 + (0.12 + 0.23 * Math.abs(Math.sin(c * 11))) * dance;
      cookie.toy.rotation.x =
        0.98 * ease(c, 2.33, 2.67) * (1 - ease(c, 2.71, 3.11));
    }
  };
}

export function lakeVisitor(ice: T.Group, call: () => void) {
  const pool = group(ice, 0.46, 0.021, -0.31);
  cyl(pool, 0, 0, 0, 0.68, 0.68, 0.018, "#234b69", 48);
  shape(pool, new T.TorusGeometry(0.68, 0.046, 6, 48), "#d5f6ff").rotation.x =
    Math.PI / 2;
  bake(pool);
  const rings = [0, 1].map(() => {
    const ring = shape(
      pool,
      new T.RingGeometry(0.94, 1, 48),
      new T.MeshBasicMaterial({
        color: "#d4faff",
        transparent: true,
        depthWrite: false,
      }),
      0,
      0.02,
      0,
    );
    ring.rotation.x = -Math.PI / 2;
    return ring;
  });
  const splash = Array.from({ length: 9 }, () =>
    ball(pool, 0, 0, 0, 0.04, 0.07, 0.04, "#b4edff"),
  );
  const bird = group(pool);
  const body = group(bird);
  const ink = "#20334d",
    orange = "#ff963c";
  ball(body, 0, 0.48, 0, 0.342, 0.437, 0.313, ink);
  ball(body, 0, 0.804, 0, 0.311, 0.292, 0.298, ink);
  ball(body, 0, 0.439, 0.119, 0.277, 0.358, 0.222, snow);
  for (const s of [-1, 1]) {
    ball(body, s * 0.104, 0.79, 0.215, 0.158, 0.172, 0.093, snow);
    ball(body, s * 0.112, 0.818, 0.305, 0.032, 0.046, 0.023, "#152033");
    ball(body, s * 0.104, 0.835, 0.326, 0.009, 0.012, 0.009, snow);
    ball(body, s * 0.162, 0.068, 0.09, 0.155, 0.067, 0.203, orange);
    ball(body, s * 0.187, 0.754, 0.286, 0.046, 0.02, 0.013, "#ffa69c");
  }
  ball(body, 0, 0.744, 0.32, 0.088, 0.046, 0.084, orange);
  cyl(body, 0, 0.618, 0, 0.31, 0.348, 0.101, red, 24);
  block(body, 0.151, 0.5, 0.322, 0.115, 0.271, 0.052, red).rotation.z = 0.21;
  bake(body);
  const flippers = [-1, 1].map((s) => {
    const wing = group(bird, s * 0.287, 0.571, 0);
    ball(wing, s * 0.044, -0.189, 0, 0.083, 0.26, 0.126, ink);
    return wing;
  });
  const scowl = group(bird);
  for (const s of [-1, 1])
    block(scowl, s * 0.109, 0.863, 0.324, 0.157, 0.034, 0.026, ink).rotation.z =
      s * 0.44;
  let t = -3,
    startled = false,
    dive = Infinity;
  bird.visible = false;
  bird.userData.hitHeight = 0.57;
  bird.userData.hitRadius = 29;
  bird.userData.action = {
    kind: "penguin",
    activate() {
      if (t < 1 || dive !== Infinity) return;
      if (!startled) {
        startled = true;
        t = 3;
        call();
      } else dive = 0;
    },
  };
  return (_: number, dt: number) => {
    t += dt;
    if (t >= 15 && dive === Infinity) dive = 0.45;
    if (dive !== Infinity) dive += dt;
    if (dive > 2.56 && dive !== Infinity) {
      t = -8 - Math.random() * 9;
      startled = false;
      dive = Infinity;
    }
    const diving = dive !== Infinity;
    const phase = diving ? dive : 0;
    const hop = ease(t, 1, 1.8) * (1 - ease(phase, 0.49, 1.18));
    const submerged = 1 - ease(t, 0.3, 1) + ease(phase, 1, 1.36);
    bird.visible = t > 0.3 && submerged < 1;
    bird.position.set(
      -0.92 * hop,
      -1.14 * submerged + 0.435 * Math.sin(hop * Math.PI),
      0.52 * hop,
    );
    bird.rotation.y = 0.14 + 0.21 * Math.sin(2.6 * t);
    bird.rotation.x = diving
      ? -Math.PI * ease(dive, 0.48, 1.25)
      : 0.065 * Math.sin(t * 3);
    scowl.visible = diving && startled;
    flippers.forEach((wing, i) => {
      const flap = startled && t < 4.52 ? 0.92 + 0.68 * Math.sin(t * 29) : 0.13;
      wing.rotation.z = (i ? 1 : -1) * (flap + 0.53 * Math.sin(hop * Math.PI));
    });
    rings.forEach((r, i) => {
      const u = ((diving ? dive - 0.93 : t) - 0.34 * i) / 1.45;
      r.visible = u > 0 && u < 1;
      if (!r.visible) return;
      r.scale.setScalar(0.27 + u * 0.92);
      (r.material as T.MeshBasicMaterial).opacity = 0.9 * (1 - u);
    });
    splash.forEach((drop, i) => {
      const u = (dive - 1.04) / 0.68;
      drop.visible = u > 0 && u < 1;
      if (!drop.visible) return;
      const a = (i * TAU) / splash.length,
        r = 0.28 + 0.57 * u;
      drop.position.set(
        r * Math.sin(a),
        u * (1 - u) * (1.42 + (i % 3)),
        r * Math.cos(a),
      );
    });
  };
}

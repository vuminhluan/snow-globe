import * as T from "three";
import {
  group,
  glowMap,
  ball,
  block,
  cyl,
  line,
  shape,
  bake,
  gold,
  red,
  snow,
  TAU,
} from "./model.ts";
import { cafe } from "./layout.ts";

const oak = "#874536",
  pine = "#366151",
  milk = "#ffe0ab",
  brass = "#f1ae45";
function sign() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const pen = c.getContext("2d")!;
  pen.fillStyle = pine;
  pen.fillRect(0, 0, 512, 96);
  pen.fillStyle = milk;
  pen.textAlign = "center";
  pen.font = "bold 66px Georgia,serif";
  pen.fillText("✦  C A F É  ✦", 256, 72);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map, toneMapped: false });
}
function terrace(p: T.Group) {
  const terrace = group(p, -1.98, 0, 3.09);
  terrace.scale.setScalar(0.74);
  cyl(terrace, 0, 1.2, 0, 0.046, 0.06, 2.4, oak);
  cyl(terrace, 0, 0.77, 0, 0.66, 0.65, 0.13, oak);
  cyl(terrace, 0, 2.42, 0, 0.08, 1.35, 0.62, "#638339", 10);
  ball(terrace, 0, 2.76, 0, 0.1, 0.12, 0.1, gold);
  for (let j = 0; j < 10; j++) {
    const rib = group(terrace);
    rib.rotation.y = (j * TAU) / 10;
    line(
      rib,
      [
        [0, 2.74, 0],
        [0, 2.43, 0.72],
        [0, 2.12, 1.34],
      ],
      0.022,
      milk,
    );
    ball(rib, 0.39, 2.09, 1.205, 0.44, 0.15, 0.13, "#627d44").rotation.y = 0.31;
  }
  for (const x of [-1, 1]) {
    block(terrace, x, 0.48, 0, 0.56, 0.13, 0.64, pine);
    block(terrace, x * 1.26, 0.8, 0, 0.1, 0.55, 0.65, oak);
    for (const z of [-0.23, 0.23]) {
      for (const dx of [-0.2, 0.2])
        block(terrace, x + dx, 0.23, z, 0.075, 0.46, 0.075, oak);
    }
  }
}
function sideTable(parent: T.Group, side: number) {
  const table = group(parent, side * 1.69, 0.2, 0.08);
  cyl(table, 0, 0.05, 0, 0.19, 0.28, 0.1, oak);
  cyl(table, 0, 0.33, 0, 0.065, 0.09, 0.57, oak);
  cyl(table, 0, 0.59, 0, 0.46, 0.45, 0.095, "#b87047", 24);
  cyl(table, 0, 0.64, 0, 0.35, 0.35, 0.014, pine, 24);
  for (const direction of [-1, 1]) {
    const x = side * direction;
    const chair = group(
      table,
      x * (direction === 1 ? 0.68 : 0.31),
      0,
      direction === 1 ? 0.04 : 0.65,
    );
    chair.rotation.y = x * (direction === 1 ? 1.56 : 0.45);
    for (const dx of [-0.16, 0.16]) {
      block(chair, dx, 0.19, -0.15, 0.047, 0.38, 0.047, oak);
      block(chair, dx, 0.39, 0.17, 0.047, 0.78, 0.047, oak);
    }
    block(chair, 0, 0.37, 0, 0.45, 0.09, 0.44, red);
    block(chair, 0, 0.72, 0.17, 0.45, 0.22, 0.066, pine);
  }
}

function cupGlaze(striped: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = striped ? "#cb3433" : "#10766e";
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = "#fff4d9";
  ctx.lineCap = "round";
  ctx.lineWidth = striped ? 38 : 11;
  if (striped) {
    for (let x = -96; x < 768; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 192);
      ctx.lineTo(x + 96, 0);
      ctx.stroke();
    }
  } else {
    for (let x = 0; x <= 768; x += 192) {
      ctx.save();
      ctx.translate(x, 96);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(TAU / 6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -72);
        ctx.moveTo(-21, -53);
        ctx.lineTo(0, -35);
        ctx.lineTo(21, -53);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, roughness: 0.45 });
}

function cocoa(parent: T.Group, side: number) {
  const y = 1.39,
    z = -1.1;
  const cup = group(parent, side * 1.13, y, z);
  shape(
    cup,
    new T.CylinderGeometry(0.19, 0.16, 0.32, 24, 1, true, Math.PI),
    cupGlaze(side > 0),
  );
  cyl(cup, 0, 0.144, 0, 0.187, 0.186, 0.014, "#582921", 24);
  cyl(cup, 0, -0.149, 0, 0.162, 0.154, 0.022, milk, 24);
  shape(
    cup,
    new T.TorusGeometry(0.185, 0.013, 6, 24),
    milk,
    0,
    0.16,
  ).rotation.x = Math.PI / 2;
  shape(cup, new T.TorusGeometry(0.093, 0.026, 7, 18), milk, side * 0.197);
  bake(cup);

  const burst = 0.52;
  let taps = 0,
    elapsed = Infinity,
    falling = false;
  cup.userData.hitRadius = 29;
  cup.userData.action = {
    kind: "cup",
    activate() {
      if (falling) return;
      taps = elapsed < burst ? taps + 1 : 1;
      elapsed = 0;
      falling = taps >= 3;
    },
  };
  return (dt: number) => {
    if (!cup.visible || elapsed === Infinity) return;
    elapsed += dt;
    const wobble = Math.max(0, 1 - elapsed / burst);
    cup.rotation.z = side * Math.sin(elapsed * 30) * 0.23 * wobble;
    if (!falling) {
      cup.position.y = y + 0.145 * Math.abs(cup.rotation.z);
      if (!wobble) elapsed = Infinity;
      return;
    }
    // Roll over the back edge before dropping out of sight.
    const tip = T.MathUtils.smoothstep(elapsed, 0.08, 0.6);
    cup.rotation.x = -1.85 * tip;
    cup.position.z = z - 0.44 * tip;
    cup.position.y =
      y +
      0.045 * Math.sin(Math.PI * tip) -
      6.6 * Math.max(0, elapsed - 0.4) ** 2;
    cup.visible = elapsed < 0.78;
  };
}

function room(parent: T.Group) {
  const g = group(parent);
  block(g, 0, 0.1, 0, 5.8, 0.19, 3.75, oak);
  block(g, 0, 1.75, -1.83, 5.7, 3.5, 0.16, "#ab6550");
  // Paneled counter, shelves, jars and cups.
  block(g, 0, 0.65, -0.9, 4.7, 1, 0.74, pine);
  block(g, 0, 1.16, -0.9, 4.85, 0.14, 0.82, oak);
  for (let i = -5; i <= 5; i++)
    block(g, i * 0.42, 0.66, -0.52, 0.035, 0.86, 0.05, "#61806a");
  for (const y of [1.75, 2.33]) {
    block(g, 0, y, -1.55, 4.8, 0.09, 0.39, oak);
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.5,
        h = 0.22 + (i % 3) * 0.06;
      cyl(
        g,
        x,
        y + 0.05 + h / 2,
        -1.55,
        0.138,
        0.143,
        h,
        [milk, red, "#75a897", "#efac54"][i % 4],
      );
      cyl(g, x, y + 0.065 + h, -1.55, 0.127, 0.14, 0.06, brass);
    }
  }
  for (const side of [-1, 1]) sideTable(g, side);
  const warm = new T.MeshBasicMaterial({ color: "#ffe49d", toneMapped: false });
  const fir = group(g, 1.91, 1.23, -0.83);
  cyl(fir, 0, 0.11, 0, 0.16, 0.115, 0.22, red);
  for (let i = 0; i < 3; i++) {
    const r = 0.3 - i * 0.065;
    cyl(fir, 0, 0.37 + i * 0.2, 0, 0.025, r, 0.39, pine);
    for (let j = 0; j < 5; j++) {
      const a = i + (j * TAU) / 5;
      ball(
        fir,
        r * 0.79 * Math.sin(a),
        0.25 + i * 0.2,
        r * 0.79 * Math.cos(a),
        0.036,
        0.036,
        0.036,
        j % 2 ? red : warm,
      );
    }
  }
  ball(fir, 0, 0.96, 0, 0.069, 0.069, 0.069, brass);
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.31,
      y = 2.7 + 0.008 * i * i;
    ball(g, x, y + 0.087, -0.44, 0.245, 0.095, 0.128, pine);
    ball(g, x, y, -0.35, 0.059, 0.059, 0.059, warm);
  }
  const table = group(g, 0, 0, 0.69);
  cyl(table, 0, 0.5, 0, 0.11, 0.17, 0.91, oak);
  cyl(table, 0, 0.91, 0, 1.04, 1, 0.13, "#ae6644", 40);
  cyl(table, 0, 0.99, 0, 0.87, 0.88, 0.025, "#983932", 40);
  cyl(table, 0, 1.01, 0, 0.83, 0.83, 0.02, "#e9bc93", 40);
  const lamp = group(table, -0.4, 1.02, -0.02);
  lamp.scale.setScalar(0.64);
  cyl(lamp, 0, 0.035, 0, 0.13, 0.17, 0.07, brass);
  cyl(lamp, 0, 0.3, 0, 0.028, 0.035, 0.52, oak);
  ball(lamp, 0, 0.17, 0, 0.074, 0.095, 0.074, brass);
  cyl(lamp, 0, 0.55, 0, 0.15, 0.3, 0.32, warm, 16);
  cyl(lamp, 0, 0.39, 0, 0.3, 0.305, 0.027, brass);
  ball(lamp, 0, 0.73, 0, 0.04, 0.05, 0.04, brass);
  bake(g);
  const cups = [-1, 1].map((side) => cocoa(g, side));
  const light = new T.PointLight("#ffb769", 5.5, 5.6, 1.6);
  light.position.set(-0.4, 1.42, 0.43);
  g.add(light);
  const fill = new T.PointLight("#ffb062", 3.3, 5, 1.5);
  fill.position.set(1, 2.3, -0.45);
  g.add(fill);
  const box = group(g, 0.29, 1.146, 0.71);
  box.scale.setScalar(0.68);
  const base = group(box);
  block(base, 0, -0.04, 0, 0.66, 0.23, 0.49, pine);
  for (const y of [-0.155, 0.082])
    block(base, 0, y, 0, 0.71, 0.057, 0.53, brass);
  block(base, 0, -0.04, 0.25, 0.25, 0.121, 0.024, brass);
  for (const x of [-0.043, 0.027]) {
    ball(base, x, -0.065, 0.266, 0.021, 0.013, 0.007, oak);
    block(base, x + 0.013, -0.036, 0.267, 0.011, 0.066, 0.01, oak);
  }
  block(base, 0.005, -0.007, 0.267, 0.081, 0.014, 0.01, oak);
  for (const x of [-0.26, 0.26])
    ball(base, x, -0.04, 0.25, 0.027, 0.027, 0.021, brass);
  cyl(base, -0.05, 0.122, 0, 0.203, 0.203, 0.03, "#261b26", 32);
  cyl(base, -0.05, 0.142, 0, 0.068, 0.068, 0.02, red);
  line(
    base,
    [
      [0.235, 0.09, -0.13],
      [0.23, 0.44, -0.13],
      [0.11, 0.5, -0.1],
    ],
    0.045,
    brass,
  );
  const horn = group(base, 0.11, 0.5, -0.1);
  horn.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(-0.71, 0.41, 0.57).normalize(),
  );
  cyl(horn, 0, 0.14, 0, 0.105, 0.04, 0.29, brass);
  cyl(horn, 0, 0.34, 0, 0.223, 0.1, 0.15, brass);
  cyl(horn, 0, 0.418, 0, 0.197, 0.197, 0.01, "#aa541b");
  cyl(horn, 0, 0.425, 0, 0.085, 0.085, 0.011, "#61352d");
  shape(
    horn,
    new T.TorusGeometry(0.222, 0.019, 7, 28),
    gold,
    0,
    0.42,
    0,
  ).rotation.x = Math.PI / 2;
  bake(base);
  let time = 0;
  box.userData.hitRadius = 34;
  box.userData.hitHeight = 0.075;
  box.userData.action = {
    kind: "music",
    activate() {
      time = 1.4;
    },
  };
  const notes = group(box);
  for (let i = 0; i < 3; i++) {
    const x = i * 0.16 - 0.28,
      y = 0.87 + 0.14 * (i % 2);
    ball(notes, x, y, 0, 0.05, 0.036, 0.02, warm);
    block(notes, x + 0.038, y + 0.07, 0, 0.019, 0.15, 0.019, warm);
    block(notes, x + 0.062, y + 0.14, 0, 0.06, 0.028, 0.019, warm);
  }
  bake(notes);
  return {
    g,
    update(dt: number) {
      for (const update of cups) update(dt);
      time = Math.max(0, time - dt);
      notes.visible = time > 0;
      notes.position.y = (1.4 - time) * 0.46;
      notes.scale.setScalar(Math.sin((time / 1.4) * Math.PI));
      box.rotation.y = 0.11 * Math.sin(time * 12) * time;
    },
  };
}

export function makeCafe(scene: T.Scene) {
  const home = group(scene, cafe.x, 0, cafe.z);
  home.rotation.y = cafe.yaw;
  const walls = group(home);
  const wall = "#efb376";
  for (const side of [-1, 1]) {
    block(walls, side * 2.85, 1.82, 0, 0.18, 3.65, 3.75, wall);
    block(walls, side * 2.41, 1.8, 1.83, 0.97, 3.62, 0.18, wall);
    block(walls, side * 1.92, 1.74, 1.96, 0.17, 2.72, 0.24, pine);
    block(walls, side * 1.32, 1.78, 1.94, 0.07, 2.7, 0.15, oak);
    for (let i = 0; i < 7; i++) {
      const x = side * (1.86 - Math.max(i - 3, 0) * 0.22);
      const y = 2.92 + Math.min(i - 3, 0) * 0.23;
      ball(walls, x, y, 2.055, 0.18, 0.155, 0.105, pine);
      ball(walls, x, y - 0.044, 2.145, 0.055, 0.055, 0.055, i % 2 ? gold : red);
    }
    const slope = group(walls, 0, 4.3, side * 1.07);
    slope.rotation.x = side * 0.59;
    block(slope, 0, 0, 0, 6.37, 0.26, 2.73, pine);
    block(slope, 0, 0.16, 0, 6.42, 0.24, 2.77, snow, 0.1);
    for (let i = -6; i <= 6; i++)
      ball(walls, i * 0.47, 3.64, side * 2.18, 0.31, 0.18, 0.19, snow);
  }
  // Snow-capped end gables.
  const gable = new T.Shape();
  gable.moveTo(-1.83, 3.53);
  gable.lineTo(1.83, 3.53);
  gable.lineTo(0, 5);
  gable.closePath();
  for (const side of [-1, 1]) {
    shape(
      walls,
      new T.ExtrudeGeometry(gable, { depth: 0.16, bevelEnabled: false }),
      wall,
      side * 2.83 - 0.08,
    ).rotation.y = Math.PI / 2;
  }
  block(walls, 0, 1.8, -1.87, 5.8, 3.6, 0.15, wall);
  block(walls, 0, 0.29, 1.84, 5.7, 0.58, 0.21, pine);
  block(walls, 0, 0.57, 1.92, 4.1, 0.14, 0.5, snow);
  block(walls, 0, 3.3, 1.8, 5.78, 0.62, 0.27, wall);
  block(walls, 0, 3.24, 2.04, 3.2, 0.61, 0.21, pine);
  block(walls, 0, 3.56, 0, 5.74, 0.16, 3.8, oak);
  block(walls, 2.38, 1.29, 1.96, 0.79, 2.59, 0.15, pine);
  ball(walls, 2.15, 1.15, 2.065, 0.07, 0.07, 0.07, gold);
  terrace(walls);
  bake(walls);
  shape(home, new T.PlaneGeometry(3.06, 0.56), sign(), 0, 3.24, 2.16);
  const pane = group(home, 0, 1.79, 1.91);
  shape(
    pane,
    new T.PlaneGeometry(3.84, 2.45),
    new T.MeshBasicMaterial({ color: "#ffcb71", toneMapped: false }),
  );
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: glowMap(),
      color: "#ffb349",
      toneMapped: false,
      opacity: 0.64,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(7.2, 5, 1);
  glow.position.z = 0.29;
  pane.add(glow);
  pane.userData.action = { kind: "cafe" };
  pane.userData.hitRadius = 26;
  const interior = room(home);
  interior.g.visible = false;
  return (inside: boolean, dt: number) => {
    pane.visible = !inside;
    interior.g.visible = inside;
    interior.update(dt);
  };
}

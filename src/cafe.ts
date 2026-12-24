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
  pen.fillText("C A F É", 256, 72);
  for (const x of [72, 440]) {
    pen.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 7 : 23;
      pen.lineTo(
        x + r * Math.sin((TAU * i) / 8),
        48 + r * Math.cos((TAU * i) / 8),
      );
    }
    pen.fill();
  }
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
  // Chairs face each other along the walls. Keep the right pair clear
  // of the turn from the entrance and the left pair clear of the staff aisle.
  const table = group(parent, side * 2.46, 0.2, side < 0 ? 0.59 : -0.07);
  for (const x of [-0.21, 0.21])
    for (const z of [-0.21, 0.21])
      cyl(table, x, 0.3, z, 0.046, 0.031, 0.6, oak, 8);
  cyl(table, 0, 0.61, 0, 0.425, 0.41, 0.079, "#b87047", 24);
  cyl(table, 0, 0.65, 0, 0.29, 0.29, 0.014, pine, 24);
  for (const direction of [-1, 1]) {
    const chair = group(table, -side * 0.06, 0, direction * 0.64);
    chair.rotation.y = direction < 0 ? Math.PI : 0;
    for (const dx of [-0.16, 0.16]) {
      block(chair, dx, 0.19, -0.15, 0.047, 0.38, 0.047, oak);
      block(chair, dx, 0.39, 0.17, 0.047, 0.78, 0.047, oak);
    }
    block(chair, 0, 0.37, 0, 0.45, 0.09, 0.44, red);
    block(chair, 0, 0.72, 0.17, 0.45, 0.22, 0.066, pine);
  }
}

function cupGlaze(index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = ["#10766e", "#ffedce", "#cb3433"][index];
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = "#fff4d9";
  ctx.lineCap = "round";
  ctx.lineWidth = index === 2 ? 31 : 10;
  if (index === 1) {
    for (let x = 0; x <= 768; x += 192) {
      ctx.fillStyle = pine;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + side * 33, 80, 44, 21, side * -0.77, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = red;
      for (const [dx, y] of [
        [0, 127],
        [-18, 103],
        [18, 103],
      ]) {
        ctx.beginPath();
        ctx.arc(x + dx, y, 17, 0, TAU);
        ctx.fill();
      }
    }
  } else if (index === 2) {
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

function cocoa(
  parent: T.Group,
  index: number,
  shatter: () => void,
  fallen: (id: number) => void,
) {
  const y = 1.39,
    z = -1.1;
  const cup = group(parent, -0.04 + 0.64 * index, y, z);
  shape(
    cup,
    new T.CylinderGeometry(0.19, 0.16, 0.32, 24, 1, true, Math.PI),
    cupGlaze(index),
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
  shape(cup, new T.TorusGeometry(0.093, 0.026, 7, 18), milk, 0.197);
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
      cup.userData.inactive = falling;
    },
  };
  return (dt: number) => {
    if (elapsed === Infinity) return;
    elapsed += dt;
    // Start this clock when the cup actually vanishes, even if the visitor
    // changes views while the sound is pending.
    if (!cup.visible) {
      if (elapsed >= 0.5) {
        elapsed = Infinity;
        shatter();
      }
      return;
    }
    const wobble = Math.max(0, 1 - elapsed / burst);
    cup.rotation.z = Math.sin(elapsed * 30) * 0.23 * wobble;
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
    if (elapsed >= 0.78) {
      cup.visible = false;
      fallen(index);
      elapsed = 0;
    }
  };
}

function room(
  parent: T.Group,
  shatter: () => void,
  fallen: (id: number) => void,
) {
  const g = group(parent);
  block(g, 0, 0.1, -0.2, 6, 0.19, 4.13, oak);
  for (let i = -7; i <= 7; i++)
    block(
      g,
      i * 0.4,
      0.19,
      -0.2,
      0.396,
      0.029,
      4.1,
      i % 2 ? "#ae684d" : "#b77050",
    );
  // Leave 0.91 m behind the counter and 1.38 m on its left.
  block(g, 0.11, 0.65, -0.9, 3.18, 1, 0.74, pine);
  block(g, 0.11, 1.16, -0.9, 3.28, 0.14, 0.82, oak);
  block(g, 0.11, 1.11, -0.487, 3.17, 0.027, 0.015, gold);
  for (let i = -5; i <= 5; i++)
    block(g, 0.11 + i * 0.3, 0.66, -0.52, 0.03, 0.85, 0.05, "#61806a");
  for (const y of [1.93, 2.52]) {
    block(g, 0, y, -2.06, 4.8, 0.09, 0.33, oak);
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.5,
        h = 0.22 + (i % 3) * 0.06;
      cyl(
        g,
        x,
        y + 0.05 + h / 2,
        -2.06,
        0.138,
        0.143,
        h,
        [milk, red, "#75a897", "#efac54"][i % 4],
      );
      cyl(g, x, y + 0.065 + h, -2.06, 0.127, 0.14, 0.06, brass);
    }
  }
  for (const side of [-1, 1]) sideTable(g, side);
  const warm = new T.MeshBasicMaterial({ color: "#ffe49d", toneMapped: false });
  const fir = group(g, -2.46, 0.86, 0.59);
  fir.scale.setScalar(0.82);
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
      y = 2.88 + 0.007 * i * i;
    ball(g, x, y + 0.087, -0.44, 0.245, 0.095, 0.128, pine);
    ball(g, x, y, -0.35, 0.059, 0.059, 0.059, warm);
  }
  const lamp = group(g, -1.27, 1.23, -0.91);
  lamp.scale.setScalar(0.64);
  cyl(lamp, 0, 0.035, 0, 0.13, 0.17, 0.07, brass);
  cyl(lamp, 0, 0.3, 0, 0.028, 0.035, 0.52, oak);
  ball(lamp, 0, 0.17, 0, 0.074, 0.095, 0.074, brass);
  cyl(lamp, 0, 0.55, 0, 0.15, 0.3, 0.32, warm, 16);
  cyl(lamp, 0, 0.39, 0, 0.3, 0.305, 0.027, brass);
  ball(lamp, 0, 0.73, 0, 0.04, 0.05, 0.04, brass);
  bake(g);
  const cups = [0, 1, 2].map((index) => cocoa(g, index, shatter, fallen));
  const light = new T.PointLight("#ffb769", 3.3, 5.6, 1.6);
  light.position.set(-1.27, 1.61, -0.48);
  g.add(light);
  const fill = new T.PointLight("#ffb062", 3.3, 5, 1.5);
  fill.position.set(1, 2.32, 0.24);
  g.add(fill);
  const box = group(g, -0.69, 1.375, -0.79);
  box.scale.setScalar(0.79);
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

// A distant silhouette keeps the window luminous without rendering the
// interior lights throughout the village.
function distantWindow() {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 224;
  const ctx = c.getContext("2d")!;
  const glow = ctx.createRadialGradient(202, 108, 10, 202, 108, 208);
  glow.addColorStop(0, "#fff0b2");
  glow.addColorStop(1, "#e78c4e");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 384, 224);
  ctx.fillStyle = "#8a463831";
  for (const y of [56, 92]) {
    ctx.fillRect(82, y, 258, 6);
    for (let i = 0; i < 9; i++)
      ctx.fillRect(92 + 27 * i, y, 15, -16 - (i % 3) * 3);
  }
  ctx.fillStyle = "#62322b80";
  ctx.fillRect(107, 146, 220, 66);
  ctx.fillRect(100, 139, 235, 8);
  ctx.fillRect(128, 109, 4, 30);
  ctx.fillStyle = "#fff4be";
  ctx.beginPath();
  ctx.moveTo(120, 99);
  ctx.lineTo(140, 99);
  ctx.lineTo(151, 119);
  ctx.lineTo(109, 119);
  ctx.fill();
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map, toneMapped: false });
}

// Paint reflections on the actual pane. Transparent surfaces do not block taps.
function storefrontGlass(parent: T.Group) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const haze = ctx.createRadialGradient(450, 256, 55, 450, 256, 465);
  haze.addColorStop(0, "rgba(208,232,255,.034)");
  haze.addColorStop(0.5, "rgba(211,234,255,.11)");
  haze.addColorStop(1, "rgba(245,250,255,.34)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, 900, 512);
  ctx.lineCap = "round";
  for (const [x, y, length, width] of [
    [110, 193, 105, 20],
    [140, 196, 77, 6],
    [432, 221, 154, 17],
    [453, 217, 102, 4],
    [600, 381, 109, 15],
    [634, 369, 80, 4],
    [745, 192, 161, 30],
  ]) {
    ctx.strokeStyle =
      width > 6 ? "rgba(235,248,255,.10)" : "rgba(255,255,255,.17)";
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length * 0.46, y - length);
    ctx.stroke();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const glass = shape(
    parent,
    new T.PlaneGeometry(4.53, 2.63),
    new T.MeshBasicMaterial({
      map,
      toneMapped: false,
      transparent: true,
      depthWrite: false,
    }),
    -0.51,
    1.66,
    1.94,
  );
  glass.castShadow = false;
}

function entrance(home: T.Group) {
  const door = group(home, 2.38, 1.45, 1.93);
  const paint = "#a12e32";
  block(door, 0, 0, 0, 1.05, 2.5, 0.16, paint);
  for (const side of [-1, 1]) {
    block(door, side * 0.57, -0.03, 0.025, 0.14, 2.61, 0.24, pine);
    block(door, side * 0.23, -0.73, 0.09, 0.39, 0.74, 0.06, "#722e30");
    block(door, side * 0.23, -0.73, 0.11, 0.31, 0.65, 0.06, paint);
  }
  block(door, 0, 1.29, 0.07, 1.39, 0.18, 0.34, pine);
  block(door, 0, 1.4, 0.12, 1.43, 0.09, 0.37, snow);
  block(door, 0, 0.53, 0.09, 0.87, 1.14, 0.05, oak);
  const warm = new T.MeshBasicMaterial({ color: "#ffd479", toneMapped: false });
  block(door, 0, 0.53, 0.12, 0.78, 1.05, 0.04, warm);
  block(door, 0, 0.53, 0.15, 0.055, 1.09, 0.048, oak);
  block(door, 0, 0.53, 0.15, 0.81, 0.055, 0.048, oak);
  block(door, -0.35, -0.27, 0.111, 0.125, 0.46, 0.04, oak);
  for (const y of [-0.42, -0.12])
    ball(door, -0.35, y, 0.167, 0.056, 0.056, 0.084, brass);
  cyl(door, -0.35, -0.27, 0.23, 0.041, 0.041, 0.33, brass);
  block(door, 0, -1.345, 0.16, 1.39, 0.21, 0.77, "#9b715b");
  block(door, 0, -1.25, 0.22, 1.41, 0.045, 0.64, "#c69468");
  bake(door);
  door.userData.action = { kind: "cafe" };
  door.userData.hitRadius = 23;
}

export function makeCafe(
  scene: T.Scene,
  shatter: () => void,
  fallen: (id: number) => void,
) {
  const home = group(scene, cafe.x, 0, cafe.z);
  home.rotation.y = cafe.yaw;
  const walls = group(home);
  const wall = "#efb376";
  for (const side of [-1, 1]) {
    block(walls, side * 3, 1.82, -0.2, 0.18, 3.65, 4.2, wall);
    const jamb = -0.51 + side * 2.265;
    block(walls, jamb, 1.64, 1.94, 0.14, 2.76, 0.2, pine);
    for (let i = 0; i < 7; i++) {
      const x = jamb - side * Math.max(i - 3, 0) * 0.22;
      const y = 2.92 + Math.min(i - 3, 0) * 0.23;
      ball(walls, x, y, 2.055, 0.18, 0.155, 0.105, pine);
      ball(walls, x, y - 0.044, 2.145, 0.055, 0.055, 0.055, i % 2 ? gold : red);
    }
    const slope = group(walls, 0, 4.3, side * 1.19 - 0.2);
    slope.rotation.x = side * 0.55;
    block(slope, 0, 0, 0, 6.56, 0.26, 2.87, pine);
    block(slope, 0, 0.16, 0, 6.61, 0.24, 2.91, snow, 0.1);
    for (let i = -6; i <= 6; i++)
      ball(walls, i * 0.485, 3.64, side * 2.43 - 0.2, 0.32, 0.18, 0.19, snow);
  }
  const gable = new T.Shape();
  gable.moveTo(-2.1, 3.53);
  gable.lineTo(2.1, 3.53);
  gable.lineTo(0, 5);
  gable.closePath();
  for (const side of [-1, 1]) {
    shape(
      walls,
      new T.ExtrudeGeometry(gable, { depth: 0.16, bevelEnabled: false }),
      wall,
      side * 3 - 0.08,
      0,
      -0.2,
    ).rotation.y = Math.PI / 2;
  }
  block(walls, 0, 1.8, -2.3, 6.1, 3.6, 0.15, wall);
  block(walls, -2.92, 1.8, 1.82, 0.34, 3.6, 0.18, wall);
  block(walls, 2.38, 2.88, 1.82, 1.35, 0.35, 0.18, wall);
  block(walls, 3.015, 1.8, 1.82, 0.15, 3.6, 0.18, wall);
  block(walls, -0.51, 0.18, 1.84, 4.58, 0.36, 0.21, pine);
  block(walls, -0.51, 0.36, 1.92, 4.61, 0.12, 0.4, snow);
  block(walls, 0, 3.3, 1.8, 6, 0.68, 0.27, wall);
  block(walls, -0.51, 3.24, 2.04, 3.2, 0.61, 0.21, pine);
  block(walls, 0, 3.56, -0.2, 6, 0.16, 4.2, oak);
  terrace(walls);
  bake(walls);
  shape(home, new T.PlaneGeometry(3.06, 0.56), sign(), -0.51, 3.24, 2.16);

  const pane = group(home, -0.51, 1.66, 1.91);
  shape(pane, new T.PlaneGeometry(4.53, 2.63), distantWindow());
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: glowMap(),
      color: "#ffb349",
      toneMapped: false,
      opacity: 0.58,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(7.2, 5, 1);
  glow.position.z = 0.29;
  pane.add(glow);
  pane.userData.action = { kind: "cafe" };
  pane.userData.hitRadius = 26;
  entrance(home);
  storefrontGlass(home);
  const interior = room(home, shatter, fallen);
  interior.g.visible = false;
  return (inside: boolean, dt: number) => {
    pane.visible = !inside;
    interior.g.visible = inside;
    interior.update(dt);
  };
}

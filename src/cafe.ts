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
  for (const side of [-1, 1]) {
    const terrace = group(p, side * 2.15, 0, 4.25);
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
      ball(rib, 0.39, 2.09, 1.205, 0.44, 0.15, 0.13, "#627d44").rotation.y =
        0.31;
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
}
function room(parent: T.Group) {
  const g = group(parent);
  block(g, 0, 0.1, 0, 5.8, 0.19, 3.75, oak);
  block(g, 0, 1.75, -1.83, 5.7, 3.5, 0.16, "#ab6550");
  // Paneled counter, shelves, jars and cups.
  block(g, 0, 0.65, -0.95, 4.7, 1, 0.82, pine);
  block(g, 0, 1.16, -0.95, 4.85, 0.14, 0.92, oak);
  for (let i = -5; i <= 5; i++)
    block(g, i * 0.42, 0.66, -0.52, 0.035, 0.86, 0.05, "#61806a");
  for (const y of [1.58, 2.28]) {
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
  for (const x of [-1.6, -1.2, 1, 1.4]) {
    cyl(g, x, 1.35, -0.77, 0.127, 0.095, 0.24, milk);
    shape(
      g,
      new T.TorusGeometry(0.062, 0.019, 6, 12),
      milk,
      x + 0.118,
      1.36,
      -0.77,
    );
  }
  const warm = new T.MeshBasicMaterial({ color: "#ffe49d", toneMapped: false });
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.46;
    ball(g, x, 2.73 + 0.036 * i * i, -0.44, 0.095, 0.095, 0.095, warm);
    ball(g, x, 2.86 + 0.036 * i * i, -0.44, 0.35, 0.13, 0.18, pine);
  }
  const table = group(g, 0, 0, 0.69);
  cyl(table, 0, 0.5, 0, 0.11, 0.17, 0.91, oak);
  cyl(table, 0, 0.91, 0, 1.04, 1, 0.13, "#ae6644", 40);
  cyl(table, 0, 0.99, 0, 0.87, 0.88, 0.025, "#983932", 40);
  cyl(table, 0, 1.01, 0, 0.83, 0.83, 0.02, "#e9bc93", 40);
  const lamp = group(table, -0.49, 1.02, -0.02);
  cyl(lamp, 0, 0.035, 0, 0.13, 0.17, 0.07, brass);
  cyl(lamp, 0, 0.3, 0, 0.028, 0.035, 0.52, oak);
  ball(lamp, 0, 0.17, 0, 0.074, 0.095, 0.074, brass);
  cyl(lamp, 0, 0.55, 0, 0.15, 0.3, 0.32, warm, 16);
  cyl(lamp, 0, 0.39, 0, 0.3, 0.305, 0.027, brass);
  ball(lamp, 0, 0.73, 0, 0.04, 0.05, 0.04, brass);
  bake(g);
  const light = new T.PointLight("#ffb769", 5.5, 5.6, 1.6);
  light.position.set(-0.45, 1.58, 0.38);
  g.add(light);
  const fill = new T.PointLight("#ffb062", 3.3, 5, 1.5);
  fill.position.set(1, 2.3, -0.45);
  g.add(fill);
  const box = group(g, 0.31, 1.21, 0.71);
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
  box.userData.hitRadius = 28;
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
    if (inside) interior.update(dt);
  };
}

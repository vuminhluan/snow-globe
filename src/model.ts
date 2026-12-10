import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Item = "tree" | "cottage" | "snowman";
const TAU = Math.PI * 2;
const materials = new Map<string, T.MeshStandardMaterial>();
function clay(color: string) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.73 }),
    );
  return materials.get(color)!;
}
type Paint = string | T.Material;
const snow = "#f4f7fb",
  ivory = "#ffe9c9",
  walnut = "#704032",
  bark = "#50352e",
  red = "#aa3835",
  gold = "#d9a154";
const unitBall = new T.SphereGeometry(1, 22, 16);
function shape(
  parent: T.Object3D,
  g: T.BufferGeometry,
  m: Paint,
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new T.Mesh(g, typeof m === "string" ? clay(m) : m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function ball(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  c: number,
  m: Paint,
) {
  const o = shape(p, unitBall, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function block(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: Paint,
  r = 0.035,
) {
  return shape(
    p,
    new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)),
    m,
    x,
    y,
    z,
  );
}
function cyl(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  top: number,
  bottom: number,
  h: number,
  m: Paint,
  n = 32,
) {
  return shape(p, new T.CylinderGeometry(top, bottom, h, n), m, x, y, z);
}
function line(p: T.Object3D, points: number[][], thickness: number, m: Paint) {
  const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  return shape(
    p,
    new T.TubeGeometry(
      path,
      Math.max(4, points.length * 2),
      thickness,
      7,
      false,
    ),
    m,
  );
}
function group(p: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
function lathe(p: T.Object3D, profile: number[][], paint: Paint) {
  return shape(
    p,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      120,
    ),
    paint,
  );
}
// Bake rigid subassemblies by material, retaining the groups used for animation and picking.
function bake(p: T.Group) {
  p.updateWorldMatrix(true, true);
  const inverse = p.matrixWorld.clone().invert(),
    parts = new Map<T.Material, T.BufferGeometry[]>();
  const originals: T.Mesh[] = [];
  p.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    const batch = parts.get(o.material) ?? [];
    batch.push(g);
    parts.set(o.material, batch);
    originals.push(o);
  });
  originals.forEach((o) => o.removeFromParent());
  for (const [m, geos] of parts) {
    shape(p, mergeGeometries(geos), m);
    geos.forEach((g) => g.dispose());
  }
}
function glowMap() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!,
    g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,248,223,.98)");
  g.addColorStop(0.14, "rgba(255,220,151,.8)");
  g.addColorStop(0.36, "rgba(255,184,85,.25)");
  g.addColorStop(1, "rgba(255,165,60,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
function foilTexture() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 128;
  const t = c.getContext("2d")!;
  // Transparent antique-gold snowflakes and small lozenges around the plinth.
  t.strokeStyle = "#e6bf80";
  t.fillStyle = "#ddae70";
  t.lineWidth = 2.4;
  t.lineCap = "round";
  for (let i = 0; i < 20; i++) {
    t.save();
    t.translate(((i + 0.5) * c.width) / 20, 64);
    for (let j = 0; j < 6; j++) {
      t.rotate(Math.PI / 3);
      t.beginPath();
      t.moveTo(0, 0);
      t.lineTo(0, -26);
      t.moveTo(-7, -17);
      t.lineTo(0, -11);
      t.lineTo(7, -17);
      t.moveTo(-5, -23);
      t.lineTo(0, -19);
      t.lineTo(5, -23);
      t.stroke();
    }
    t.restore();
    t.save();
    t.translate((i * c.width) / 20, 64);
    t.rotate(Math.PI / 4);
    t.fillRect(-3, -3, 6, 6);
    t.restore();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function makeBase(p: T.Group) {
  const wood = clay("#753b31"),
    dark = clay("#4b2827");
  const brass = new T.MeshStandardMaterial({
    color: "#d6a66f",
    metalness: 0.46,
    roughness: 0.34,
  });
  lathe(
    p,
    [
      [0.001, -0.87],
      [2.43, -0.87],
      [2.6, -0.84],
      [2.69, -0.78],
      [2.69, -0.71],
      [2.63, -0.66],
      [2.54, -0.63],
      [2.46, -0.54],
      [2.46, -0.27],
      [2.57, -0.21],
      [2.69, -0.15],
      [2.71, -0.07],
      [2.64, 0],
      [0.001, 0],
    ],
    wood,
  );
  lathe(
    p,
    [
      [2.59, -0.845],
      [2.67, -0.81],
      [2.7, -0.77],
      [2.7, -0.742],
      [2.67, -0.73],
    ],
    brass,
  );
  lathe(
    p,
    [
      [2.46, -0.59],
      [2.5, -0.56],
      [2.5, -0.535],
      [2.46, -0.526],
    ],
    dark,
  );
  lathe(
    p,
    [
      [2.462, -0.516],
      [2.474, -0.512],
      [2.474, -0.499],
      [2.462, -0.496],
    ],
    brass,
  );
  lathe(
    p,
    [
      [2.462, -0.276],
      [2.474, -0.27],
      [2.474, -0.256],
      [2.462, -0.25],
    ],
    brass,
  );
  lathe(
    p,
    [
      [2.64, -0.18],
      [2.7, -0.15],
      [2.723, -0.12],
      [2.72, -0.096],
      [2.68, -0.084],
    ],
    brass,
  );
  const band = shape(
    p,
    new T.CylinderGeometry(2.465, 2.465, 0.235, 128, 1, true),
    new T.MeshStandardMaterial({
      map: foilTexture(),
      transparent: true,
      alphaTest: 0.25,
      roughness: 0.5,
    }),
    0,
    -0.385,
  );
  band.castShadow = false;
  ball(p, 0, 0.017, 0, 2.66, 0.28, 2.66, snow);
}
function pineLayer(
  p: T.Group,
  r: number,
  h: number,
  base: number,
  color: string,
  phase: number,
) {
  const rings = [
    [0.01, 0],
    [0.89, 0.015],
    [0.99, 0.065],
    [1, 0.12],
    [0.86, 0.27],
    [0.63, 0.48],
    [0.43, 0.67],
    [0.22, 0.86],
    [0.06, 0.99],
    [0.002, 1.02],
  ];
  const geo = new T.LatheGeometry(
    rings.map(([w, y]) => new T.Vector2(w * r, y * h)),
    56,
  );
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i),
      angle = Math.atan2(x, z),
      level = a.getY(i) / h;
    const fold =
      Math.cos(angle * 8 + phase) * 0.6 + Math.cos(angle * 5 - phase) * 0.4;
    const scale = 1 + 0.09 * fold * (1 - level);
    a.setXYZ(
      i,
      x * scale,
      base + a.getY(i) - 0.085 * r * (1 - level) * (1 + fold),
      z * scale,
    );
  }
  geo.computeVertexNormals();
  shape(p, geo, color);
}
function pine(p: T.Group, x: number, z: number, size: number) {
  const g = group(p, x, 0.19, z);
  g.scale.setScalar(size);
  cyl(g, 0, 0.15, 0, 0.09, 0.14, 0.46, bark);
  for (let i = 0; i < 3; i++) {
    const r = 0.47 - i * 0.105,
      y = 0.23 + i * 0.38;
    pineLayer(
      g,
      r,
      0.74 - i * 0.075,
      y,
      ["#41635a", "#51766c", "#68877a"][i],
      i,
    );
    pineLayer(g, r * 0.91, 0.67 - i * 0.075, y + 0.095, snow, i);
  }
}
function starShape(
  p: T.Group,
  x: number,
  y: number,
  z: number,
  r: number,
  m: Paint,
) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const length = i % 2 ? r * 0.46 : r;
    return [Math.cos(angle) * length, Math.sin(angle) * length, 0];
  });
  const faces: number[] = [];
  for (let i = 0; i < 10; i++) {
    const next = points[(i + 1) % 10];
    faces.push(
      0,
      0,
      r * 0.42,
      ...points[i],
      ...next,
      0,
      0,
      -r * 0.3,
      ...next,
      ...points[i],
    );
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(faces, 3));
  geometry.setAttribute(
    "uv",
    new T.Float32BufferAttribute(new Float32Array((faces.length / 3) * 2), 2),
  );
  geometry.computeVertexNormals();
  return shape(p, geometry, m, x, y, z);
}
function treeModel(
  p: T.Group,
  bulbs: T.MeshStandardMaterial,
  star: T.MeshStandardMaterial,
) {
  cyl(p, 0, 0.25, 0, 0.18, 0.22, 0.58, bark);
  const levels = [
    { r: 1.0, h: 1.52, y: 0.3 },
    { r: 0.81, h: 1.4, y: 1.09 },
    { r: 0.6, h: 1.23, y: 1.83 },
    { r: 0.39, h: 1.02, y: 2.51 },
  ];
  const lights: number[] = [];
  levels.forEach(({ r, h, y }, i) => {
    pineLayer(
      p,
      r,
      h,
      y,
      ["#205647", "#28634f", "#33715a", "#428063"][i],
      i * 0.6,
    );
    const wire: number[][] = [];
    for (let j = 0; j <= 64; j++) {
      const a = (j / 64) * TAU,
        yy = 0.17 + 0.055 * Math.sin(a * 3 + 0.7 * i);
      const radius =
        r *
        (1.0 - (yy - 0.12) * 0.92) *
        (1 +
          0.075 *
            (0.6 * Math.cos(a * 8 + i * 0.6) +
              0.4 * Math.cos(a * 5 - i * 0.6)));
      const x = Math.sin(a) * radius,
        z = Math.cos(a) * radius,
        bottom = y + h * yy - 0.035;
      wire.push([x, bottom, z]);
      if (j % 4 === 0 && j < 64) {
        ball(p, x, bottom, z, 0.033, 0.036, 0.033, bulbs);
        lights.push(x, bottom, z);
      }
    }
    line(p, wire, 0.012, "#b49354");
    const colors = ["#b53135", "#d3a558", "#d6b590", "#ad3c39"];
    for (let j = 0; j < 9 - i; j++) {
      const a = (j * TAU) / (9 - i) + 0.25 + i * 0.39,
        rr = r * (0.8 + 0.028 * Math.cos(a * 8 + i * 0.6));
      const x = Math.sin(a) * rr,
        z = Math.cos(a) * rr,
        yy = y + h * 0.31;
      const rad = 0.083 - i * 0.009;
      ball(p, x, yy, z, rad, rad * 1.08, rad, colors[(j + i) % 4]);
      cyl(p, x, yy + rad, z, rad * 0.27, rad * 0.29, 0.03, gold, 12);
    }
  });
  starShape(p, 0, 3.64, 0, 0.265, star);
  return lights;
}
function windowFrame(
  p: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  light: Paint,
) {
  block(p, x, y, z, w + 0.11, h + 0.1, 0.085, walnut);
  block(p, x, y, z + 0.049, w, h, 0.035, light);
  block(p, x, y, z + 0.073, 0.035, h, 0.03, ivory);
  block(p, x, y, z + 0.075, w, 0.04, 0.03, ivory);
  block(p, x, y - h / 2 - 0.045, z + 0.045, w + 0.17, 0.08, 0.15, snow);
}
function cottageModel(p: T.Group, light: T.MeshStandardMaterial) {
  block(p, 0, 0.53, 0, 1.31, 1.07, 1.07, "#b4754d", 0.05);
  const s = new T.Shape();
  s.moveTo(-0.65, 1.04);
  s.lineTo(0.65, 1.04);
  s.lineTo(0, 1.76);
  s.closePath();
  shape(
    p,
    new T.ExtrudeGeometry(s, { depth: 1.05, bevelEnabled: false }),
    "#ba8158",
    0,
    0,
    -0.525,
  );
  for (const sign of [-1, 1]) {
    const a = sign * 0.8,
      x = sign * 0.39;
    block(p, x, 1.4, 0, 1.18, 0.16, 1.43, "#8d3833", 0.045).rotation.z = -a;
    block(p, x, 1.49, 0, 1.2, 0.19, 1.47, snow, 0.08).rotation.z = -a;
    for (let j = 0; j < 6; j++)
      ball(
        p,
        sign * 0.795,
        0.99,
        -0.6 + j * 0.23,
        0.1,
        0.1 + (j % 3) * 0.025,
        0.15,
        snow,
      );
  }
  block(p, 0.39, 1.7, -0.21, 0.25, 0.57, 0.27, "#9a5146");
  block(p, 0.39, 1.985, -0.21, 0.31, 0.1, 0.33, snow);
  for (let i = 0; i < 3; i++)
    block(p, 0.39, 1.51 + i * 0.14, -0.062, 0.24, 0.019, 0.012, "#c99271");
  for (const side of [-1, 1]) {
    block(p, side * 0.606, 0.54, 0.546, 0.082, 1.02, 0.06, "#936344");
    const beam = block(
      p,
      side * 0.265,
      1.32,
      0.553,
      0.052,
      0.66,
      0.052,
      "#98694d",
    );
    beam.rotation.z = -side * 0.69;
  }
  block(p, -0.27, 0.39, 0.558, 0.43, 0.79, 0.085, "#724233");
  block(p, -0.27, 0.37, 0.616, 0.34, 0.69, 0.045, "#446858");
  ball(p, -0.16, 0.36, 0.65, 0.032, 0.032, 0.026, gold);
  const wreath = shape(
    p,
    new T.TorusGeometry(0.089, 0.027, 9, 24),
    "#315f46",
    -0.27,
    0.55,
    0.655,
  );
  wreath.rotation.z = 0.1;
  ball(p, -0.27, 0.467, 0.674, 0.04, 0.026, 0.025, red);
  windowFrame(p, 0.31, 0.65, 0.55, 0.36, 0.39, light);
  const side = group(p, -0.665, 0, -0.02);
  side.rotation.y = -Math.PI / 2;
  windowFrame(side, 0, 0.64, 0, 0.43, 0.38, light);
  const back = group(p, 0, 0, -0.545);
  back.rotation.y = Math.PI;
  windowFrame(back, 0, 0.65, 0, 0.55, 0.4, light);
  const side2 = group(p, 0.665, 0, 0.05);
  side2.rotation.y = Math.PI / 2;
  windowFrame(side2, 0, 0.61, 0, 0.37, 0.41, light);
  const rim = shape(
    p,
    new T.TorusGeometry(0.113, 0.026, 8, 30),
    ivory,
    0,
    1.26,
    0.551,
  );
  rim.rotation.z = 0.2;
  ball(p, 0, 1.26, 0.54, 0.112, 0.112, 0.03, light);
  block(p, 0, 1.26, 0.577, 0.02, 0.21, 0.018, walnut);
  block(p, -0.27, 0.055, 0.7, 0.55, 0.11, 0.3, snow);
}
function snowmanModel(p: T.Group) {
  ball(p, 0, 0.37, 0, 0.43, 0.42, 0.415, snow);
  ball(p, 0, 0.85, 0.01, 0.32, 0.34, 0.31, snow);
  ball(p, 0, 1.28, 0.025, 0.279, 0.275, 0.266, snow);
  const coal = "#342f33";
  for (const x of [-0.094, 0.094])
    ball(p, x, 1.33, 0.272, 0.034, 0.038, 0.027, coal);
  const nose = shape(
    p,
    new T.ConeGeometry(0.056, 0.19, 16),
    "#db813c",
    0.002,
    1.266,
    0.328,
  );
  nose.rotation.x = Math.PI * 0.48;
  const smile = group(p, 0, 1.206, 0.247);
  for (let j = -2; j <= 2; j++)
    ball(
      smile,
      j * 0.037,
      0.011 * j * j,
      0.012 - 0.004 * j * j,
      0.014,
      0.014,
      0.014,
      coal,
    );
  for (let j = 0; j < 3; j++)
    ball(
      p,
      0,
      0.92 - j * 0.195,
      0.315 + (j === 2 ? 0.044 : 0),
      0.034,
      0.033,
      0.025,
      coal,
    );
  ball(p, 0, 1.057, 0.01, 0.3, 0.094, 0.293, red);
  const scarf = block(p, 0.145, 0.884, 0.276, 0.12, 0.36, 0.065, red, 0.045);
  scarf.rotation.z = 0.2;
  for (let j = 0; j < 2; j++)
    block(
      p,
      0.166,
      0.76 + j * 0.065,
      0.311,
      0.115,
      0.022,
      0.013,
      "#e5b69c",
    ).rotation.z = 0.2;
  const hat = group(p, -0.013, 1.52, 0.01);
  hat.rotation.z = -0.1;
  cyl(hat, 0, 0.017, 0, 0.325, 0.324, 0.072, "#293a41");
  cyl(hat, 0, 0.166, 0, 0.211, 0.24, 0.26, "#30434a");
  cyl(hat, 0, 0.09, 0, 0.235, 0.243, 0.07, red);
  ball(hat, -0.17, 0.095, 0.167, 0.055, 0.03, 0.028, "#436c49");
  ball(hat, -0.13, 0.081, 0.198, 0.031, 0.033, 0.027, red);
  const arm = group(p, 0.26, 0.86, 0.01);
  line(
    arm,
    [
      [0, 0, 0],
      [0.17, 0.1, 0.01],
      [0.3, 0.29, 0.04],
    ],
    0.031,
    bark,
  );
  line(
    arm,
    [
      [0.16, 0.1, 0.01],
      [0.3, 0.15, 0.025],
    ],
    0.023,
    bark,
  );
  line(
    p,
    [
      [-0.26, 0.86, 0],
      [-0.43, 1.0, 0],
      [-0.58, 1.15, 0.02],
    ],
    0.032,
    bark,
  );
  line(
    p,
    [
      [-0.43, 1.0, 0],
      [-0.56, 1.04, 0.05],
    ],
    0.021,
    bark,
  );
  return { arm, smile };
}
function present(
  p: T.Group,
  x: number,
  z: number,
  size: number,
  paint: string,
  ribbon: string,
  angle: number,
) {
  const g = group(p, x, 0.24, z);
  g.rotation.y = angle;
  block(g, 0, size * 0.47, 0, size, size * 0.94, size, paint);
  block(
    g,
    0,
    size * 0.48,
    0,
    size * 0.17,
    size * 0.97,
    size * 1.02,
    ribbon,
    0.01,
  );
  block(
    g,
    0,
    size * 0.48,
    0,
    size * 1.02,
    size * 0.97,
    size * 0.16,
    ribbon,
    0.01,
  );
  for (const sign of [-1, 1]) {
    const bow = shape(
      g,
      new T.TorusGeometry(size * 0.12, size * 0.027, 6, 16),
      ribbon,
      sign * size * 0.11,
      size * 1.03,
      0,
    );
    bow.scale.y = 0.65;
    bow.rotation.z = sign * 0.45;
  }
}
function lamp(p: T.Group, x: number, z: number) {
  const g = group(p, x, 0.22, z),
    iron = "#465251";
  cyl(g, 0, 0.055, 0, 0.105, 0.14, 0.11, iron);
  cyl(g, 0, 0.39, 0, 0.033, 0.049, 0.68, iron);
  cyl(g, 0, 0.75, 0, 0.12, 0.055, 0.1, iron, 4);
  block(
    g,
    0,
    0.881,
    0,
    0.146,
    0.204,
    0.146,
    new T.MeshStandardMaterial({
      color: "#ffda86",
      emissive: "#ffa62e",
      emissiveIntensity: 1,
    }),
  );
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      block(g, a * 0.078, 0.88, b * 0.078, 0.018, 0.22, 0.018, iron);
  cyl(g, 0, 1.037, 0, 0.02, 0.155, 0.12, iron, 4).rotation.y = Math.PI / 4;
  ball(g, 0, 1.104, 0, 0.027, 0.037, 0.027, gold);
}
export function makeVillage(scene: T.Scene) {
  const fixed = group(scene);
  makeBase(fixed);
  const tree = group(scene, 0.12, 0.26, -0.3),
    cottage = group(scene, -1.3, 0.25, 0.4),
    snowman = group(scene, 1.18, 0.25, 1.08);
  cottage.rotation.y = 0.42;
  snowman.rotation.y = -0.19;
  const bulbs = new T.MeshStandardMaterial({
    color: "#fff4bf",
    emissive: "#ffd078",
    emissiveIntensity: 2,
  });
  const star = new T.MeshStandardMaterial({
    color: "#ffce67",
    emissive: "#f2a237",
    emissiveIntensity: 0.63,
    metalness: 0.26,
    roughness: 0.37,
  });
  const windowLight = new T.MeshStandardMaterial({
    color: "#ffda8d",
    emissive: "#ffac41",
    emissiveIntensity: 1.05,
  });
  const lights = treeModel(tree, bulbs, star);
  cottageModel(cottage, windowLight);
  [
    [-1.95, -0.62, 1.05],
    [-1.19, -1.41, 1.28],
    [1.4, -1.14, 1.36],
    [2.03, -0.2, 0.84],
    [-0.12, -1.99, 0.91],
  ].forEach(([x, z, s]) => pine(fixed, x, z, s));
  for (let i = 0; i < 8; i++) {
    const z = 0.95 + i * 0.192,
      x = -1.32 + 0.17 * i + 0.1 * Math.sin(i * 0.8);
    ball(
      fixed,
      x,
      0.25 - 0.013 * i,
      z,
      0.15,
      0.035,
      0.1,
      i % 2 ? "#b7b7b4" : "#c4c0b9",
    ).rotation.y = i * 0.52;
  }
  for (let i = 0; i < 4; i++)
    present(
      fixed,
      [-0.21, 0.41, 0.78, -0.5][i],
      [0.64, 0.58, 0.37, 0.32][i],
      [0.29, 0.37, 0.23, 0.23][i],
      ["#aa4441", "#ddba7e", "#4a7a6d", "#b6584d"][i],
      i === 1 ? red : gold,
      i * 0.45,
    );
  for (let i = 0; i < 6; i++) {
    const a = -1.2 + i * 0.43,
      x = Math.sin(a) * 2.24,
      z = -Math.cos(a) * 2.24;
    block(fixed, x, 0.46, z, 0.12, 0.5, 0.12, "#9a7359");
    ball(fixed, x, 0.72, z, 0.095, 0.054, 0.095, snow);
    if (i < 5) {
      const b = a + 0.43,
        xx = Math.sin(b) * 2.24,
        zz = -Math.cos(b) * 2.24;
      for (const y of [0.39, 0.56])
        line(
          fixed,
          [
            [x, y, z],
            [(x + xx) / 2, y - 0.008, (z + zz) / 2],
            [xx, y, zz],
          ],
          0.042,
          "#ad8969",
        );
    }
  }
  lamp(fixed, -1.7, 1.22);
  lamp(fixed, 0.3, 1.54);
  const shadowParts = [
    [tree.position.x, tree.position.z, 1.08, 0.79],
    [-1.3, 0.4, 0.9, 0.62],
    [1.18, 1.08, 0.51, 0.41],
  ];
  for (const [x, z, w, d] of shadowParts)
    ball(fixed, x, 0.255, z, w, 0.025, d, "#d4dce1");
  bake(fixed);
  bake(tree);
  bake(cottage);
  const { arm, smile } = snowmanModel(snowman);
  const robin = group(snowman, -0.06, 1.83, 0.02);
  robin.visible = false;
  ball(robin, 0, 0.06, 0, 0.105, 0.08, 0.074, "#8b614d");
  ball(robin, -0.057, 0.1, 0.047, 0.062, 0.067, 0.05, "#b75c3e");
  ball(robin, -0.09, 0.125, 0.076, 0.013, 0.013, 0.011, "#2a2829");
  const beak = shape(
    robin,
    new T.ConeGeometry(0.022, 0.069, 12),
    gold,
    -0.123,
    0.099,
    0.052,
  );
  beak.rotation.z = Math.PI / 2;
  ball(robin, 0.104, 0.084, -0.013, 0.085, 0.024, 0.04, "#715445").rotation.z =
    0.31;
  const glowGeometry = new T.BufferGeometry();
  glowGeometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(lights, 3),
  );
  const glow = new T.Points(
    glowGeometry,
    new T.PointsMaterial({
      size: 0.18,
      map: glowMap(),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  tree.add(glow);
  const starHalo = new T.Sprite(
    new T.SpriteMaterial({
      map: glowMap(),
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  starHalo.position.set(0, 3.64, -0.025);
  starHalo.scale.setScalar(1.17);
  tree.add(starHalo);
  const hearth = new T.PointLight("#ffa04d", 1.5, 2.1);
  hearth.position.set(0.28, 0.6, 0.78);
  cottage.add(hearth);
  const smoke = group(cottage, 0.39, 2.04, -0.21);
  const smokePuffs = Array.from({ length: 4 }, () =>
    ball(
      smoke,
      0,
      0,
      0,
      0.08,
      0.08,
      0.08,
      new T.MeshBasicMaterial({
        color: "#e0dfdf",
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    ),
  );
  const items = { tree, cottage, snowman };
  for (const key of Object.keys(items) as Item[])
    items[key].userData.item = key;
  return {
    items,
    arm,
    smile,
    glow,
    bulbs,
    star,
    windowLight,
    smoke,
    smokePuffs,
    hearth,
    starHalo,
    robin,
  };
}

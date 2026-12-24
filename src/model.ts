import { ornaments, isTallCottage } from "./layout.ts";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2;
const materials = new Map<string, T.MeshStandardMaterial>();
function clay(color: string) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.73 }),
    );
  const material = materials.get(color)!;
  material.userData.clay = true;
  return material;
}
type Paint = string | T.Material;
const snow = "#f4f7fb",
  ivory = "#ffe9c9",
  walnut = "#704032",
  bark = "#50352e",
  red = "#aa3835",
  gold = "#d9a154";
const unitBall = new T.SphereGeometry(1, 12, 8);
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
    new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 3, h / 3, d / 3)),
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
  n = 16,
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
// Merge a rigid assembly into one tinted clay mesh plus its independent lights.
const tinted = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.83,
});
const reduced = new WeakMap<T.BufferGeometry, T.BufferGeometry>();
const tinyBall = new T.SphereGeometry(1, 6, 4);
function distantGeometry(g: T.BufferGeometry) {
  if (g === unitBall) return tinyBall.clone();
  if (g instanceof RoundedBoxGeometry) {
    const { width, height, depth } = g.parameters;
    return new T.BoxGeometry(width, height, depth);
  }
  if (g instanceof T.TorusGeometry) {
    const { radius, tube } = g.parameters;
    return new T.TorusGeometry(radius, tube, 5, 12);
  }
  if (g instanceof T.LatheGeometry && g.parameters.segments === 14) {
    const p = g.parameters.points;
    const floor = g.attributes.position.getY(0);
    return new T.LatheGeometry([p[0], p[2], p[5], p[9]], 9).translate(
      0,
      floor,
      0,
    );
  }
  return g.clone();
}
function bake(p: T.Group) {
  p.updateWorldMatrix(true, true);
  const inverse = p.matrixWorld.clone().invert();
  const batches = new Map<
    T.Material,
    { near: T.BufferGeometry[]; far: T.BufferGeometry[] }
  >();
  p.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const matrix = new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld);
    const m = o.material.userData.clay ? tinted : o.material;
    const list = batches.get(m) ?? { near: [], far: [] };
    const prepare = (g: T.BufferGeometry) => {
      if (!g.index)
        g.setIndex(
          Array.from({ length: g.attributes.position.count }, (_, i) => i),
        );
      g.applyMatrix4(matrix);
      if (m === tinted) {
        const colors = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < colors.length; i += 3)
          o.material.color.toArray(colors, i);
        g.setAttribute("color", new T.BufferAttribute(colors, 3));
      }
      return g;
    };
    list.near.push(prepare(o.geometry.clone()));
    list.far.push(prepare(distantGeometry(o.geometry)));
    batches.set(m, list);
  });
  p.clear();
  for (const [m, { near, far }] of batches) {
    const geometry = mergeGeometries(near);
    reduced.set(geometry, mergeGeometries(far));
    shape(p, geometry, m);
  }
}

export function perimeterTrees(
  scene: T.Scene,
  prototype: T.Group,
  trees: number[][],
) {
  // The outer ring is seen at a distance. Batch neighboring trees in arcs so
  // the frustum can still cull most of them from street-level viewpoints.
  const trunk = prototype.children[0] as T.Mesh;
  const geometry = reduced.get(trunk.geometry)!;
  const matrix = new T.Matrix4(),
    scale = new T.Vector3();
  const arcs: T.InstancedMesh[] = [];
  for (let start = 0; start < trees.length; start += 8) {
    const arc = new T.InstancedMesh(
      geometry,
      trunk.material,
      Math.min(8, trees.length - start),
    );
    arc.castShadow = arc.receiveShadow = true;
    arc.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(arc);
    arcs.push(arc);
  }
  return (t: number) => {
    for (const [i, arc] of arcs.entries()) {
      for (let j = 0; j < arc.count; j++) {
        const [x, z, s] = trees[i * 8 + j];
        matrix.makeRotationZ(0.016 * Math.sin(t * 0.78 + x + z));
        matrix.scale(scale.setScalar(s));
        arc.setMatrixAt(j, matrix.setPosition(x, 0, z));
      }
      arc.instanceMatrix.needsUpdate = true;
    }
  };
}

// Switch geometry only. Materials, transforms and picking stay on the same mesh.
export function detailLevels(scene: T.Scene) {
  const parts: {
    mesh: T.Mesh;
    near: T.BufferGeometry;
    far: T.BufferGeometry;
    center: T.Vector3;
  }[] = [];
  scene.updateMatrixWorld();
  scene.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return;
    const near = mesh.geometry,
      far = reduced.get(near);
    if (!far) return;
    near.computeBoundingSphere();
    parts.push({
      mesh,
      near,
      far,
      center: near.boundingSphere.center.clone().applyMatrix4(mesh.matrixWorld),
    });
  });
  return (camera: T.PerspectiveCamera, threshold: number) => {
    const distance = threshold / Math.tan((camera.fov * Math.PI) / 360);
    for (const part of parts) {
      part.mesh.geometry =
        camera.position.distanceToSquared(part.center) < distance * distance
          ? part.near
          : part.far;
    }
  };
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
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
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
  const wood = clay("#b0717a"),
    dark = clay("#79475b");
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
}
function pineLayer(
  p: T.Group,
  r: number,
  h: number,
  base: number,
  color: string,
  phase: number,
  bellPocket = false,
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
    // Keep this cutout at both detail levels. Ordinary 14-sided layers
    // are simplified back to a circular profile in distantGeometry.
    bellPocket ? 28 : r > 0.5 ? 48 : 14,
  );
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i),
      angle = Math.atan2(x, z),
      level = a.getY(i) / h;
    const fold =
      Math.cos(angle * 8 + phase) * 0.6 + Math.cos(angle * 5 - phase) * 0.4;
    // Recess the lower bough and its snow together under the hanging bell.
    const recess = bellPocket
      ? 0.38 * T.MathUtils.smoothstep(Math.cos(angle + 0.33), 0.73, 0.986)
      : 0;
    const scale = (1 - recess) * (1 + 0.09 * fold * (1 - level));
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
function pine(
  p: T.Group,
  x: number,
  z: number,
  size: number,
  cover?: T.Group,
  bellPocket = false,
) {
  const g = group(p, x, 0, z);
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
      bellPocket && i === 0,
    );
    pineLayer(
      cover ?? g,
      r * 0.91,
      0.67 - i * 0.075,
      y + 0.095,
      snow,
      i,
      bellPocket && i === 0,
    );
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
    for (let j = 0; j <= 66; j++) {
      const a = (j / 66) * TAU,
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
      if (j % 3 === 0 && j < 66) {
        ball(p, x, bottom, z, 0.038, 0.041, 0.038, bulbs);
        lights.push(x, bottom, z);
      }
    }
    line(p, wire, 0.012, "#b49354");
    const colors = ["#de3b44", "#f9bd58", "#fee4bc", "#cf454b"];
    for (const [j, { angle: a, radius: rr }] of ornaments(i, r).entries()) {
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
function cottageModel(
  p: T.Group,
  light: T.MeshStandardMaterial,
  index: number,
) {
  const [wall, roof, door] = [
    ["#dc9390", "#944052", "#276955"],
    ["#92bdb1", "#416674", "#b6423a"],
    ["#e8c09b", "#8b4244", "#496c78"],
    ["#91b0d2", "#4d6589", "#92353d"],
    ["#efb7ad", "#a75044", "#447369"],
    ["#b0bf99", "#586270", "#994b3b"],
  ][index % 6];
  const tall = isTallCottage(index);
  const lift = tall ? 0.71 : 0;
  block(p, 0, 0.53 + lift / 2, 0, 1.31, 1.07 + lift, 1.07, wall, 0.05);
  const attic = group(p, 0, lift, 0);
  const s = new T.Shape();
  s.moveTo(-0.65, 1.04);
  s.lineTo(0.65, 1.04);
  s.lineTo(0, 1.76);
  s.closePath();
  shape(
    attic,
    new T.ExtrudeGeometry(s, { depth: 1.05, bevelEnabled: false }),
    wall,
    0,
    0,
    -0.525,
  );
  for (const sign of [-1, 1]) {
    const a = sign * 0.8,
      x = sign * 0.39;
    block(attic, x, 1.4, 0, 1.18, 0.16, 1.43, roof, 0.045).rotation.z = -a;
    block(attic, x, 1.49, 0, 1.2, 0.19, 1.47, snow, 0.08).rotation.z = -a;
    for (let j = 0; j < 6; j++)
      ball(
        attic,
        sign * 0.795,
        0.99,
        -0.6 + j * 0.23,
        0.1,
        0.1 + (j % 3) * 0.025,
        0.15,
        snow,
      );
  }
  if (tall) {
    block(p, 0, 1, 0, 1.36, 0.073, 1.12, walnut);
    for (const sign of [-1, 1]) {
      windowFrame(p, sign * 0.31, 1.36, 0.55, 0.29, 0.35, light);
      const side = group(p, sign * 0.665);
      side.rotation.y = (sign * Math.PI) / 2;
      windowFrame(side, 0, 1.36, 0, 0.39, 0.35, light);
      block(p, sign * 0.606, 1.36, 0.546, 0.082, 0.74, 0.06, "#936344");
    }
  } else if ([1, 4, 7, 10, 13].includes(index)) {
    // A small gabled dormer protrudes through the side roof.
    const dormer = group(attic, -0.58, 1.45, 0.08);
    dormer.rotation.y = -Math.PI / 2;
    block(dormer, 0, 0, -0.16, 0.46, 0.43, 0.43, wall);
    windowFrame(dormer, 0, 0, 0.058, 0.24, 0.23, light);
    for (const sign of [-1, 1]) {
      block(
        dormer,
        sign * 0.132,
        0.23,
        -0.09,
        0.42,
        0.077,
        0.59,
        roof,
      ).rotation.z = -sign * 0.69;
      block(
        dormer,
        sign * 0.132,
        0.29,
        -0.09,
        0.42,
        0.098,
        0.62,
        snow,
      ).rotation.z = -sign * 0.69;
    }
  }
  const chimney = group(p, 0, lift);
  block(chimney, 0.39, 1.7, -0.21, 0.25, 0.57, 0.27, "#9a5146");
  block(chimney, 0.39, 1.985, -0.21, 0.31, 0.1, 0.33, snow);
  for (let i = 0; i < 3; i++)
    block(
      chimney,
      0.39,
      1.51 + i * 0.14,
      -0.062,
      0.24,
      0.019,
      0.012,
      "#c99271",
    );
  bake(chimney);
  chimney.removeFromParent();
  for (const side of [-1, 1]) {
    block(p, side * 0.606, 0.54, 0.546, 0.082, 1.02, 0.06, "#936344");
    const beam = block(
      attic,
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
  block(p, -0.27, 0.37, 0.616, 0.34, 0.69, 0.045, door);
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
    attic,
    new T.TorusGeometry(0.113, 0.026, 8, 30),
    ivory,
    0,
    1.26,
    0.551,
  );
  rim.rotation.z = 0.2;
  ball(attic, 0, 1.26, 0.54, 0.112, 0.112, 0.03, light);
  block(attic, 0, 1.26, 0.577, 0.02, 0.21, 0.018, walnut);
  block(p, -0.27, 0.055, 0.7, 0.55, 0.11, 0.3, snow);
  if (index % 2 === 0) {
    for (const sign of [-1, 1])
      block(p, 0.31 + sign * 0.248, 0.65, 0.604, 0.092, 0.42, 0.04, door);
  } else {
    for (let i = 0; i < 7; i++)
      ball(
        p,
        (i - 3) * 0.15,
        lift + 1.01 + 0.01 * (i - 3) ** 2,
        0.612,
        0.045,
        0.045,
        0.045,
        i % 2 ? red : gold,
      );
  }
  bake(p);
  p.add(chimney);
  return chimney;
}
function snowmanModel(p: T.Group) {
  const base = group(p);
  const torso = group(p);
  const head = group(p, 0, 1.28, 0);
  const face = group(head, 0, -1.28);
  ball(base, 0, 0.37, 0, 0.43, 0.42, 0.415, snow);
  ball(torso, 0, 0.85, 0.01, 0.32, 0.34, 0.31, snow);
  ball(face, 0, 1.28, 0.025, 0.279, 0.275, 0.266, snow);
  const coal = "#342f33";
  for (const x of [-0.094, 0.094])
    ball(face, x, 1.33, 0.272, 0.034, 0.038, 0.027, coal);
  const nose = shape(
    face,
    new T.ConeGeometry(0.056, 0.19, 16),
    "#db813c",
    0.002,
    1.266,
    0.328,
  );
  nose.rotation.x = Math.PI * 0.48;
  const smile = group(head, 0, -0.074, 0.247);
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
  bake(face);
  bake(smile);
  const brows = group(head);
  for (const side of [-1, 1])
    block(
      brows,
      side * 0.094,
      0.09,
      0.28,
      0.122,
      0.028,
      0.024,
      coal,
    ).rotation.z = side * 0.42;
  bake(brows);
  brows.visible = false;
  for (let j = 0; j < 3; j++)
    ball(
      j === 2 ? base : torso,
      0,
      0.92 - j * 0.195,
      0.315 + (j === 2 ? 0.044 : 0),
      0.034,
      0.033,
      0.025,
      coal,
    );
  const outfits = [
    red,
    "#267681",
    "#201f25",
    "#19754f",
    "#2975bb",
    "#d53338",
  ].map((color, index) => {
    const clothes = group(torso);
    const cap = group(p, 0, 1.5, 0);
    const hatParts = group(cap, 0, -1.5);
    if (index >= 3) {
      const holly = "#d62e38";
      const striped = index === 4;
      ball(clothes, 0, 1.06, 0.01, 0.304, 0.093, 0.3, color);
      const end = group(clothes, 0.135, 0.874, 0.288);
      end.rotation.z = 0.19;
      block(end, 0, 0, 0, 0.135, 0.42, 0.076, color);
      if (striped) {
        cyl(clothes, 0, 1.06, 0.01, 0.309, 0.309, 0.043, snow, 32);
        for (let j = 0; j < 4; j++)
          block(end, 0, j * 0.105 - 0.16, 0, 0.14, 0.049, 0.08, snow, 0.007);
      }
      for (let j = -2; j <= 2; j++)
        cyl(
          end,
          j * 0.026,
          -0.23,
          0,
          0.009,
          0.012,
          0.067,
          striped ? snow : color,
        );
      if (index === 3) {
        ball(hatParts, 0, 1.56, 0.025, 0.262, 0.202, 0.265, holly);
        line(
          hatParts,
          [
            [0, 1.61, 0],
            [0.15, 1.74, 0],
            [0.34, 1.56, 0.02],
          ],
          0.098,
          holly,
        );
        ball(hatParts, 0, 1.48, 0.023, 0.312, 0.075, 0.308, snow);
        ball(hatParts, 0.352, 1.49, 0.035, 0.092, 0.1, 0.092, snow);
      } else {
        line(
          hatParts,
          [
            [-0.29, 1.3, 0],
            [-0.19, 1.51, 0],
            [0, 1.58, 0],
            [0.19, 1.51, 0],
            [0.29, 1.3, 0],
          ],
          0.032,
          striped ? color : holly,
        );
        for (const s of [-1, 1]) {
          if (striped) {
            ball(hatParts, s * 0.294, 1.31, 0.02, 0.118, 0.16, 0.143, color);
            for (let j = 0; j < 16; j++) {
              const a = (j * TAU) / 16;
              ball(
                hatParts,
                s * 0.326,
                1.31 + 0.13 * Math.cos(a),
                0.02 + 0.115 * Math.sin(a),
                0.048,
                0.04,
                0.04,
                "#9ed6ef",
              );
            }
          } else {
            const antler = group(hatParts, 0, 0, 0);
            antler.rotation.y = s > 0 ? 0 : Math.PI;
            line(
              antler,
              [
                [0.14, 1.55, 0],
                [0.265, 1.71, 0],
                [0.31, 1.92, 0],
              ],
              0.034,
              walnut,
            );
            line(
              antler,
              [
                [0.26, 1.71, 0],
                [0.385, 1.76, 0],
                [0.45, 1.85, 0],
              ],
              0.031,
              walnut,
            );
            line(
              antler,
              [
                [0.29, 1.82, 0],
                [0.21, 1.88, 0],
              ],
              0.028,
              walnut,
            );
            ball(antler, 0.17, 1.55, 0.026, 0.047, 0.047, 0.047, gold);
          }
        }
      }
    } else if (index === 2) {
      cyl(hatParts, 0, 1.5, 0, 0.36, 0.36, 0.068, color);
      cyl(hatParts, 0, 1.72, 0, 0.232, 0.24, 0.41, color);
      cyl(hatParts, 0, 1.58, 0, 0.243, 0.246, 0.087, red);
      for (const sign of [-1, 1]) {
        ball(
          clothes,
          sign * 0.108,
          1.054,
          0.284,
          0.116,
          0.096,
          0.066,
          "#d62e38",
        ).rotation.z = sign * 0.29;
      }
      ball(clothes, 0, 1.05, 0.335, 0.057, 0.061, 0.048, red);
    } else {
      ball(clothes, 0, 1.057, 0.01, 0.3, 0.094, 0.293, color);
      block(
        clothes,
        0.145,
        0.884,
        0.276,
        0.12,
        0.36,
        0.065,
        color,
        0.045,
      ).rotation.z = 0.2;
      const trim = index ? "#ffc882" : ivory;
      for (let j = 0; j < 2; j++)
        block(
          clothes,
          0.166,
          0.76 + j * 0.065,
          0.311,
          0.115,
          0.022,
          0.013,
          trim,
        ).rotation.z = 0.2;
      const hat = group(hatParts, 0, 1.47, 0.02);
      hat.rotation.z = index ? 0.19 : -0.13;
      ball(hat, 0, 0.065, 0, 0.283, 0.25, 0.278, color);
      cyl(hat, 0, 0.02, 0, 0.292, 0.29, 0.105, color, 24);
      for (let j = 0; j < 22; j++) {
        const a = (j * TAU) / 22;
        ball(
          hat,
          0.287 * Math.sin(a),
          0.021,
          0.287 * Math.cos(a),
          0.022,
          0.049,
          0.022,
          j % 2 ? color : trim,
        );
      }
      ball(hat, 0, 0.332, 0, 0.096, 0.096, 0.096, trim);
    }
    bake(clothes);
    bake(cap);
    return { clothes, cap };
  });
  const arm = group(torso, 0.26, 0.86, 0.01);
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
    torso,
    [
      [-0.26, 0.86, 0],
      [-0.43, 1.0, 0],
      [-0.58, 1.15, 0.02],
    ],
    0.032,
    bark,
  );
  line(
    torso,
    [
      [-0.43, 1.0, 0],
      [-0.56, 1.04, 0.05],
    ],
    0.021,
    bark,
  );
  bake(base);
  bake(arm);
  return { arm, outfits, head, base, torso, smile, brows };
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
  const g = group(p, x, 0, z);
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
function lamp(p: T.Group, light: T.MeshStandardMaterial) {
  const g = group(p),
    iron = "#465251";
  cyl(g, 0, 0.055, 0, 0.105, 0.14, 0.11, iron);
  cyl(g, 0, 0.39, 0, 0.033, 0.049, 0.68, iron);
  cyl(g, 0, 0.75, 0, 0.12, 0.055, 0.1, iron, 4);
  block(g, 0, 0.881, 0, 0.146, 0.204, 0.146, light);
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      block(g, a * 0.078, 0.88, b * 0.078, 0.018, 0.22, 0.018, iron);
  cyl(g, 0, 1.037, 0, 0.02, 0.155, 0.12, iron, 4).rotation.y = Math.PI / 4;
  ball(g, 0, 1.104, 0, 0.027, 0.037, 0.027, gold);
  cyl(g, 0, 1.06, 0, 0.019, 0.136, 0.091, snow, 4).rotation.y = Math.PI / 4;
  bake(p);
}
function bench(p: T.Group) {
  for (const s of [-1, 1]) {
    for (const d of [-1, 1])
      block(p, s * 0.85, 0.28, d * 0.21, 0.105, 0.56, 0.11, "#314859");
    block(p, s * 0.85, 0.78, -0.23, 0.11, 0.77, 0.11, "#314859");
  }
  for (const y of [0.77, 1.02])
    block(p, 0, y, -0.18, 2.28, 0.205, 0.12, walnut);
  block(p, 0, 1.15, -0.18, 2.28, 0.09, 0.15, snow);
  block(p, 0, 0.52, 0, 2.28, 0.14, 0.65, walnut);
  block(p, 0, 0.6, 0, 2.28, 0.07, 0.65, snow);
}
export {
  ball,
  block,
  group,
  shape,
  cyl,
  line,
  bake,
  glowMap,
  makeBase,
  pine,
  treeModel,
  starShape,
  cottageModel,
  snowmanModel,
  present,
  lamp,
  bench,
  snow,
  gold,
  red,
  TAU,
};

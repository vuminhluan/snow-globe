import * as T from "three";
import {
  friends,
  cafe,
  benches,
  houses,
  lake,
  lamps,
  paths,
  pines,
  stops,
} from "./layout.ts";
import {
  ball,
  bench,
  bake,
  group,
  makeBase,
  shape,
  snow,
  TAU,
} from "./model.ts";

function groundMap() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 2048;
  const c = canvas.getContext("2d")!;
  c.scale(canvas.width / 48, canvas.height / 48);
  c.translate(24, 24);
  c.fillStyle = "#dbe9ff";
  c.fillRect(-24, -24, 48, 48);
  c.lineCap = "round";
  function road(width: number, tint: string) {
    c.strokeStyle = tint;
    c.lineWidth = width;
    c.beginPath();
    for (const [a, b] of paths) {
      c.moveTo(...stops[a]);
      c.lineTo(...stops[b]);
    }
    c.stroke();
  }
  road(2.15, "#ced3e1");
  road(1.94, "#dacfc5");
  c.fillStyle = "#dacfc5";
  c.beginPath();
  c.arc(0, -1, 7.55, 0, TAU);
  c.fill();
  c.beginPath();
  c.arc(0, -1, 6.4, 0, TAU);
  c.strokeStyle = "#c7b9ae";
  c.lineWidth = 0.11;
  c.stroke();
  c.fillStyle = "#e6edff";
  c.beginPath();
  c.arc(0, -1, 4.72, 0, TAU);
  c.fill();
  function pool(x: number, z: number, r: number, color: string) {
    const grad = c.createRadialGradient(x, z, 0, x, z, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "transparent");
    c.fillStyle = grad;
    c.fillRect(x - r, z - r, 2 * r, 2 * r);
  }
  for (const [x, z, a] of houses) {
    c.save();
    c.translate(x, z);
    c.rotate(-a);
    c.lineWidth = 1.04;
    c.strokeStyle = "#e7dcd0";
    c.beginPath();
    c.moveTo(-0.82, 1.5);
    c.lineTo(-0.82, 3.1);
    c.lineTo(0, 4.9);
    c.stroke();
    c.fillStyle = "#909ebe";
    c.fillRect(-1.98, -1.65, 3.96, 3.3);
    c.restore();
    pool(x, z, 4, "#383960db");
  }
  for (const [x, z, r] of pines) pool(x, z, r * 0.78, "#394569cd");
  for (const [x, z] of [...benches, ...friends, ...lamps])
    pool(x, z, 1.38, "#33406baa");
  pool(0, -1, 5.8, "#35375ce3");
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function terrain(scene: T.Scene) {
  const base = group(scene, 0, -0.6);
  base.scale.set(9.1, 5.8, 9.1);
  makeBase(base);
  const land = group(scene);
  const floor = shape(
    land,
    new T.CircleGeometry(24, 160),
    new T.MeshStandardMaterial({ map: groundMap(), roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const edge = shape(
    land,
    new T.LatheGeometry(
      [
        [23.99, -0.8],
        [24.36, -0.56],
        [24.4, -0.31],
        [24.29, -0.12],
        [24, 0],
      ].map(([r, y]) => new T.Vector2(r, y)),
      160,
    ),
    snow,
  );
  edge.castShadow = false;
  const fixed = group(scene);
  for (const [x, z, a] of benches) {
    const b = group(fixed, x, 0, z);
    b.rotation.y = a;
    bench(b);
  }
  for (const [x, z, a] of houses) {
    if (x === cafe.x && z === cafe.z) continue;
    const yard = group(fixed, x, 0, z);
    yard.rotation.y = a;
    for (const [dx, dz, r] of [
      [1.4, 2.42, 0.56],
      [0.76, 2.6, 0.33],
      [-1.93, 2.2, 0.32],
    ]) {
      ball(yard, dx, 0.22, dz, r, r, r, "#437766");
      ball(yard, dx, 0.22 + r * 0.47, dz, r * 0.95, r * 0.67, r * 0.95, snow);
    }
  }
  for (let i = 0; i < 42; i++) {
    const a = (i * TAU) / 42;
    ball(
      fixed,
      (lake.rx + 0.09) * Math.cos(a),
      -0.06,
      lake.z + (lake.rz + 0.09) * Math.sin(a),
      0.69,
      0.21 + 0.1 * Math.sin(i * 9),
      0.47,
      snow,
    );
  }
  bake(fixed);
}

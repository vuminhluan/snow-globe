import * as T from "three";
import {
  friends,
  approaches,
  bellDrift,
  lanterns,
  lanes,
  nearestPoint,
  shrubs,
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
  c.fillStyle = "#f1f6ff";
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
  road(1.93, "#c8d1e2");
  road(1.68, "#cdbfb6");
  c.fillStyle = "#cdbfb6";
  c.beginPath();
  c.arc(0, -1, 7.05, 0, TAU);
  c.fill();
  c.beginPath();
  c.arc(0, -1, 6.4, 0, TAU);
  c.strokeStyle = "#c7b9ae";
  c.lineWidth = 0.11;
  c.stroke();
  c.fillStyle = "#e6edff";
  c.beginPath();
  c.arc(0, -1, 5.04, 0, TAU);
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
    c.fillStyle = "#909ebe";
    c.fillRect(-1.98, -1.65, 3.96, 3.3);
    c.restore();
    pool(x, z, 4, "#383960db");
  }
  for (const { door, end, length } of approaches) {
    c.save();
    c.translate(...door);
    c.rotate(Math.atan2(end[1] - door[1], end[0] - door[0]));
    c.strokeStyle = "#d2dbea";
    c.lineWidth = 1.15;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(length - 0.64, 0);
    c.stroke();
    const stones = Math.ceil(length / 0.64);
    for (let j = 0; j < stones; j++) {
      c.beginPath();
      c.ellipse(
        ((j + 0.5) * length) / stones,
        0.08 * Math.sin(3.7 * j),
        0.225,
        0.37,
        0.14 * Math.sin(2 * j),
        0,
        TAU,
      );
      c.fillStyle = j % 2 ? "#91898b" : "#a59890";
      c.fill();
      c.strokeStyle = "#eef4ff";
      c.lineWidth = 0.048;
      c.stroke();
    }
    c.restore();
  }
  for (const [x, z, r] of pines) pool(x, z, r * 0.78, "#394569cd");
  for (const [x, z] of [...benches, ...friends, ...lamps])
    pool(x, z, 1.38, "#33406baa");
  for (const [x, z] of [...lanterns, bellDrift]) pool(x, z, 0.88, "#42426c99");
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
  for (const [x, z, r] of shrubs) {
    ball(fixed, x, 0.22, z, r, r, r, "#437766");
    ball(fixed, x, 0.22 + r * 0.47, z, r * 0.95, r * 0.67, r * 0.95, snow);
  }
  banks(scene);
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

// Leave gaps at intersections and every doorstep. All banks share one mesh.
function banks(scene: T.Scene) {
  const strips = [
    ...lanes.map(([a, b]) => ({ a, b, width: 1.07 })),
    ...approaches.map(({ door, end }) => ({ a: door, b: end, width: 0.72 })),
  ];
  const matrices: T.Matrix4[] = [];
  for (const strip of strips) {
    const { a, b, width } = strip;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    const n = Math.ceil(length / (width * 0.8));
    for (let j = 0; j < n; j++)
      for (const side of [-1, 1]) {
        const u = (j + 0.5) / n;
        const x = a[0] + dx * u + (side * width * dz) / length;
        const z = a[1] + dz * u - (side * width * dx) / length;
        if (Math.hypot(x, z + 1) < 7.05) continue;
        const blocked = strips.some((other) => {
          if (other === strip) return false;
          const [cx, cz] = nearestPoint([x, z], other.a, other.b);
          return Math.hypot(cx - x, cz - z) < other.width + 0.33 * width;
        });
        if (blocked) continue;
        const matrix = new T.Matrix4().makeRotationY(-Math.atan2(dz, dx));
        matrix.scale(
          new T.Vector3(
            (0.77 * length) / n,
            width * (0.105 + 0.03 * Math.sin(x * 7 + z)),
            0.26 * width,
          ),
        );
        matrices.push(matrix.setPosition(x, -0.022, z));
      }
  }
  const mounds = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 2, 0, TAU, 0, Math.PI / 2),
    new T.MeshLambertMaterial({ color: snow }),
    matrices.length,
  );
  matrices.forEach((m, i) => mounds.setMatrixAt(i, m));
  mounds.raycast = () => {};
  mounds.receiveShadow = true;
  scene.add(mounds);
}

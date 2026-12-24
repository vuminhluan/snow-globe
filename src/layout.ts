// World coordinates are metres. Path segments define the painted lanes on the ground.
export type Point = readonly [number, number];
export const stops: Record<string, Point> = {
  plaza: [0, 8.6],
  rear: [0, -8],
  north: [0, -11.8],
  park: [0, 20],
};
export const cafe = { x: -9, z: -15.7, yaw: 0.44, index: 5 };
// The model and the branch picker share the same ornament positions.
export function ornaments(i: number, r: number) {
  return Array.from({ length: 9 - i }, (_, j) => {
    const angle = (j * Math.PI * 2) / (9 - i) + 0.25 + i * 0.39;
    const radius = r * (0.8 + 0.028 * Math.cos(angle * 8 + i * 0.6));
    return { angle, radius };
  });
}
export function chooseBranches(random = Math.random) {
  const selected: { angle: number; y: number; r: number }[] = [];
  for (const [i, center] of [0, 2.09, -2.09, 1.05, Math.PI, -1.05].entries()) {
    const level = i < 3 ? 0 : 1;
    const r = level ? 3.34 : 4.02;
    const baubles = ornaments(level, level ? 3.24 : 4);
    const distance = (a: number, b: number, radius: number) =>
      Math.hypot(
        r * Math.sin(a) - radius * Math.sin(b),
        r * Math.cos(a) - radius * Math.cos(b),
      );
    const slots = [-0.21, -0.14, -0.07, 0, 0.07, 0.14, 0.21]
      .map((offset) => center + offset)
      // Exclude the sector that projects onto the café on narrow screens.
      .filter(
        (angle) =>
          (i !== 3 || angle > 0.88) &&
          baubles.every(
            (b) =>
              distance(angle, b.angle, b.radius) > 0.86 &&
              Math.abs(
                Math.atan2(
                  Math.sin(angle - b.angle),
                  Math.cos(angle - b.angle),
                ),
              ) > (level ? 0.27 : 0.24),
          ) &&
          selected.every((c) => distance(angle, c.angle, c.r) > 1.4),
      );
    const angle = slots[Math.floor(random() * slots.length)];
    selected.push({
      angle,
      r,
      y: (level ? 6.25 : 3.32) + (random() - 0.5) * 0.32,
    });
  }
  return selected;
}
export const cardAnchors = chooseBranches();
export const paths: [string, string][] = [["rear", "north"]];
export const houses: [number, number, number][] = [];
export const lamps: Point[] = [];
export const gnome: Point = [13.35, -7.53];
export const foxDen: Point = [-4.14, -16.88];
export const bellFir: Point = [9.4, -5.35];
export const benches: [number, number, number][] = [];
export const pines: [number, number, number][] = [
  [foxDen[0] - 0.67, foxDen[1] - 1.45, 1.77],
  [foxDen[0] + 0.83, foxDen[1] - 0.96, 1.19],
];
export const friends = [
  [4.95, 10.55, -0.48],
  [-5.12, 17.35, 1.4],
  [3.9, 17.45, -0.73],
];
export const lake = { x: 0, z: 14, rx: 6, rz: 3.8 };
for (const s of [-1, 1]) {
  const prefix = s === 1 ? "east" : "west";
  const add = (name: string, x: number, z: number, ...neighbors: string[]) => {
    const id = prefix + name;
    stops[id] = [s * x, z];
    for (const n of neighbors) paths.push([id, n in stops ? n : prefix + n]);
  };
  add("Bow", 3.25, 3.9, "plaza");
  add("Square", 5.6, 5, "Bow");
  add("Tree", 7, -1, "Square");
  add("Fir", 5, -6, "Tree", "rear");
  add("Cross", 11.9, -9, "Fir");
  add("Row", 6, -11.8, "Cross", "north");
  add("Gate", 11.9, -3, "Cross", "Tree");
  add("Lane", 11.9, 3.5, "Gate", "Square");
  add("Garden", 11.9, 9.7, "Lane");
  add("Bridge", 7.6, 9.4, "Garden", "Square", "plaza");
  add("Lake", 8, 14, "Bridge");
  add("Bank", 5.8, 18.4, "Lake", "park");
  houses.push(
    [s * 16.5, -9.3, -s * 1.23],
    [s * 17, -2.9, -s * 1.51],
    [s * 17, 3.7, -s * 1.59],
    [s * 16, 10.3, -s * 1.85],
    [s * 12, 14.9, -s * 2.93],
    [s * 9, -15.7, -s * 0.44],
  );
  if (s === 1) houses.push([3.1, -16.9, -0.07]);
  lamps.push(
    [s * 3.9, 6.8],
    [s * 7.6, 1.8],
    [s * 2.8, -8.25],
    [s * 13.55, 6.6],
    s === 1 ? [13.21, 0.28] : [-13.6, -6.3],
    s === 1 ? [8.4, -12.4] : [-10.9, -12.03],
    [s * 9.55, 11.32],
    [s * 4.1, 20.35],
  );
  benches.push(
    [s * 8.94, 2.79, -s * 0.23],
    [s * 7, -4.8, -s * 0.95],
    [s * 8.45, 16.8, -s * 2.18],
    [s === 1 ? 4.1 : -1.6, -13.45, 0],
  );
  pines.push(
    [s * 9.6, 1, 2.68],
    [s * 9.4, -5.35, 2.2],
    [s * 4.3, -9.4, 1.55],
    [s * 9.55, 6.75, 2.4],
    [s * 10.5, 17.8, 2.05],
    [s * 7.9, 18.6, 1.5],
    [s * 6.25, 11.85, 1.15],
    s === 1 ? [14.65, 0.3, 1.65] : [-15.03, 0.86, 1.37],
    [s * 13, -12.8, 2.1],
  );
}
for (let i = 0; i < 55; i++) {
  const a = (2 * Math.PI * i) / 55,
    r = 22.35 + 0.42 * Math.cos(i * 2.7);
  const size =
    (1.75 + 1.22 * Math.sin(i * 5.6) ** 2) * (1 - 0.45 * Math.cos(a));
  pines.push([r * Math.sin(a), r * Math.cos(a), size]);
}
export function neighbors(stop: string) {
  return paths
    .filter((p) => p.includes(stop))
    .map(([a, b]) => (a === stop ? b : a));
}

// Retain the original east-side proportions and paint after removing the west cottage.
export const cottageStyle = (i: number) => (i > cafe.index ? i + 1 : i);
export const isTallCottage = (index: number) => [0, 7, 11].includes(index);
export const cottageWidth = (i: number) => (isTallCottage(i) ? 2.42 : 3.23);
export const cottageDepth = (i: number) => 2.89 + 0.15 * (cottageStyle(i) % 3);
export function nearestPoint(
  [x, z]: Point,
  [a, b]: Point,
  [c, d]: Point,
): Point {
  const dx = c - a,
    dz = d - b;
  const u = Math.max(
    0,
    Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
  );
  return [a + u * dx, b + u * dz];
}
export const lanes = paths.map(([a, b]) => [stops[a], stops[b]] as const);
export const approaches = houses.map(([x, z, yaw], i) => {
  const dx = i === cafe.index ? 2.38 : -0.27 * cottageWidth(i);
  const dz = i === cafe.index ? 2.08 : 0.8 * cottageDepth(i);
  const door: Point = [
    x + dx * Math.cos(yaw) + dz * Math.sin(yaw),
    z - dx * Math.sin(yaw) + dz * Math.cos(yaw),
  ];
  const distance = ([a, b]: Point) => Math.hypot(a - door[0], b - door[1]);
  const end = lanes
    .map(([a, b]) => nearestPoint(door, a, b))
    .sort((a, b) => distance(a) - distance(b))[0];
  return { door, end, length: distance(end) };
});

export const shrubs = houses.flatMap(([x, z, yaw], i) => {
  if (i === cafe.index) return [];
  return [
    [1.4, 2.42, 0.56],
    [0.76, 2.6, 0.33],
    [-1.93, 2.2, 0.32],
  ]
    .map(([dx, dz, r]) => [
      x + dx * Math.cos(yaw) + dz * Math.sin(yaw),
      z - dx * Math.sin(yaw) + dz * Math.cos(yaw),
      r,
    ])
    .filter(([x, z, r]) =>
      approaches.every(({ door, end }) => {
        const [a, b] = nearestPoint([x, z], door, end);
        return Math.hypot(x - a, z - b) > r + 0.64;
      }),
    );
});

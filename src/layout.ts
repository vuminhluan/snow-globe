// World coordinates are metres. The path texture and walking graph share these segments.
export type Point = readonly [number, number];
export const stops: Record<string, Point> = {
  plaza: [0, 8.6],
  rear: [0, -8],
  north: [0, -11.8],
  park: [0, 20],
};
export const entries = {
  plaza: { stop: "plaza", yaw: 0, pitch: 0.324 },
  residential: { stop: "eastLane", yaw: -0.38, pitch: 0.145 },
  park: { stop: "park", yaw: 0, pitch: 0.035 },
};
export type District = keyof typeof entries;
export const paths: [string, string][] = [["rear", "north"]];
export const houses: [number, number, number][] = [];
export const lamps: Point[] = [];
export const benches: [number, number, number][] = [];
export const pines: [number, number, number][] = [];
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
    [s * 3.1, -16.9, -s * 0.07],
  );
  lamps.push(
    [s * 3.9, 6.8],
    [s * 7.6, 1.8],
    [s * 2.8, -8.25],
    [s * 13.55, 6.6],
    [s * 13.6, -6.3],
    [s * 8.4, -12.4],
    [s * 9.55, 12.2],
    [s * 4.1, 20.35],
  );
  benches.push(
    [s * 8.94, 2.79, -s * 0.23],
    [s * 7, -4.8, -s * 0.95],
    [s * 8.45, 16.8, -s * 2.18],
    [s * 1.6, -13.45, 0],
  );
  pines.push(
    [s * 9.6, 1, 2.68],
    [s * 9.4, -5.35, 2.2],
    [s * 4.3, -9.4, 1.55],
    [s * 9.55, 6.75, 2.4],
    [s * 10.5, 17.8, 2.05],
    [s * 7.9, 18.6, 1.5],
    [s * 6.25, 11.85, 1.15],
    [s * 14.65, 0.3, 1.65],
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

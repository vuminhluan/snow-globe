import { flyby, snowyPine } from "./winter.ts";
import { makeCafe } from "./cafe.ts";
import { hangingCards } from "./cards.ts";
import * as T from "three";
import { chimneySmoke } from "./smoke.ts";
import { cafe, friends, houses, lake, lamps, pines } from "./layout.ts";
import { terrain } from "./terrain.ts";
import {
  ball,
  bake,
  cottageModel,
  isTallCottage,
  glowMap,
  gold,
  group,
  lamp,
  pine,
  present,
  red,
  shape,
  snowmanModel,
  TAU,
  treeModel,
} from "./model.ts";
export type Item =
  | "sleigh"
  | "pine"
  | "music"
  | "tree"
  | "lamp"
  | "cottage"
  | "chimney"
  | "snowman"
  | "lake";
export type Interaction =
  | { kind: "card"; index: number }
  | { kind: "cafe" }
  | {
      kind: Item;
      activate: () => void;
    };

export function makeVillage(scene: T.Scene, play: (item: Item) => void) {
  terrain(scene);
  const windowView = makeCafe(scene);
  const flight = flyby(scene, () => play("sleigh"));
  const ticks: ((time: number, dt: number) => void)[] = [];
  const glow = glowMap();
  function interactive(o: T.Object3D, kind: Item, activate: () => void) {
    o.userData.action = { kind, activate };
  }
  function halo(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    size: number,
    opacity: number,
  ) {
    const light = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    light.scale.setScalar(size);
    light.material.toneMapped = false;
    light.material.color.set("#ffbc65");
    light.position.set(x, y, z);
    parent.add(light);
    return light;
  }
  function illumination(obj: T.Group, kind: "lamp" | "cottage", phase: number) {
    const lantern = kind === "lamp";
    const paint = new T.MeshStandardMaterial({
      color: "#ffb04b",
      emissive: "#ff8012",
    });
    const light = lantern
      ? halo(obj, 0, 0.89, 0, 1.32, 0.56)
      : halo(obj, 0.31, 0.65, 0.66, 1.15, 0.29);
    const pool = new T.Mesh(
      new T.PlaneGeometry(1.6, 1.6),
      new T.MeshBasicMaterial({
        map: glow,
        color: "#ffc164",
        toneMapped: false,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
      }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(lantern ? 0 : 0.31, 0.009, lantern ? 0 : 0.88);
    obj.add(pool);
    let on = true;
    interactive(obj, kind, () => {
      on = !on;
      light.visible = pool.visible = on;
      paint.color.set(on ? "#ffb04b" : "#374762");
    });
    ticks.push((t) => {
      paint.emissiveIntensity = on
        ? 1.23 + 0.38 * Math.sin(t * 1.43 + phase * 4)
        : 0;
    });
    return paint;
  }
  const tree = group(scene, 0, 0, -1);
  tree.scale.setScalar(4);
  const bulbs = new T.MeshStandardMaterial({
    color: "#ffebae",
    emissive: "#ffb329",
  });
  const star = new T.MeshStandardMaterial({
    color: "#ffd268",
    emissive: "#ffa31d",
  });
  const lights = treeModel(tree, bulbs, star);
  bake(tree);
  const haloGeo = new T.BufferGeometry();
  haloGeo.setAttribute("position", new T.Float32BufferAttribute(lights, 3));
  const garland = new T.Points(
    haloGeo,
    new T.PointsMaterial({
      map: glow,
      size: 1.56,
      color: "#ffbc68",
      toneMapped: false,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  tree.add(garland);
  const topper = halo(tree, 0, 3.64, 0.03, 1.52, 0.89);
  const gifts = group(tree);
  for (let i = 0; i < 13; i++) {
    const a = (i * TAU) / 13;
    present(
      gifts,
      Math.sin(a) * 1.035,
      Math.cos(a) * 1.035,
      0.18 + 0.079 * (i % 3),
      [red, "#328376", "#e6b365", "#a34a5e"][i % 4],
      i % 4 === 2 ? red : gold,
      a + 0.2,
    );
  }
  bake(gifts);
  const cards = hangingCards(scene);
  let pattern = 0;
  interactive(tree, "tree", () => {
    pattern = (pattern + 1) % 3;
    const color = ["#ffb329", "#6acfff", "#ff506e"][pattern];
    bulbs.color.set(["#ffe599", "#8bceff", "#ff7792"][pattern]);
    bulbs.emissive.set(color);
    garland.material.color.set(color);
  });
  ticks.push((t) => {
    const wave = 0.5 + 0.5 * Math.sin(t * [1.7, 3.5, 5][pattern]);
    bulbs.emissiveIntensity = 1.1 + wave * 2.1;
    star.emissiveIntensity = 0.83 + wave * 0.77;
    garland.material.opacity = 0.5 + 0.5 * wave;
    topper.material.opacity = 0.73 + wave * 0.23;
  });

  const prototype = group(new T.Group());
  pine(prototype, 0, 0, 1);
  bake(prototype);
  for (const [x, z, size] of pines) {
    if ([11.85, 6.75, -5.35, 18.6].includes(z)) {
      ticks.push(snowyPine(scene, x, z, size));
      continue;
    }
    const g = prototype.clone();
    scene.add(g);
    g.position.set(x, 0, z);
    g.scale.setScalar(size);
    ticks.push((t) => {
      g.rotation.z = 0.016 * Math.sin(t * 0.78 + x + z);
    });
  }
  // Distant trees extend the horizon only from eye height.
  const horizon = group(scene);
  for (let i = 0; i < 72; i++) {
    const a = (i * TAU) / 72,
      r = 27 + 2 * Math.sin(i * 9);
    const g = prototype.clone();
    horizon.add(g);
    g.position.set(r * Math.sin(a), -1, r * Math.cos(a));
    g.scale.setScalar(4 + 1.85 * Math.sin(i * 6.7));
    g.traverse((o) => (o.castShadow = false));
  }

  const beyond = new T.Mesh(
    new T.RingGeometry(23.94, 45, 96),
    new T.MeshLambertMaterial({ color: "#dbe9ff", transparent: true }),
  );
  beyond.rotation.x = -Math.PI / 2;
  beyond.position.y = -0.035;
  horizon.add(beyond);
  const distantTrees = (
    prototype.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
  ).material.clone();
  distantTrees.transparent = true;
  horizon.traverse((o) => {
    if (o instanceof T.Mesh && o !== beyond) o.material = distantTrees;
  });
  horizon.visible = false;
  const addSmoke = chimneySmoke(scene, houses.length);
  houses.forEach(([x, z, yaw], i) => {
    if (i === cafe.index) return;
    const home = group(scene, x, 0, z);
    home.rotation.y = yaw;
    home.scale.set(
      isTallCottage(i) ? 2.42 : 3.23,
      2.49 + 0.14 * ((i * 3) % 5),
      2.89 + 0.15 * (i % 3),
    );
    const building = group(home);
    const chimney = cottageModel(building, illumination(home, "cottage", i), i);
    const smoke = addSmoke(home, i, chimney.position.y);
    interactive(chimney, "chimney", smoke.activate);
    ticks.push(smoke.update);
  });
  lamps.forEach(([x, z], i) => {
    const post = group(scene, x, 0, z);
    post.scale.setScalar(3.1);
    lamp(group(post), illumination(post, "lamp", i));
  });
  for (const [x, z, a] of friends) {
    const friend = group(scene, x, 0, z);
    friend.rotation.y = a;
    friend.userData.hitRadius = 22;
    friend.userData.hitHeight = 0.88;
    friend.scale.setScalar(1.48);
    const { arm, outfits } = snowmanModel(friend);
    arm.removeFromParent();
    bake(friend);
    bake(arm);
    friend.add(arm, ...outfits);
    let outfit = 0,
      last = -1;
    function dress() {
      outfits.forEach((o, i) => (o.visible = i === outfit));
    }
    dress();
    let seconds = 0;
    interactive(friend, "snowman", () => {
      const choices = [0, 1, 2, 3].filter((n) => n !== last && n !== outfit);
      last = choices[Math.floor(Math.random() * choices.length)];
      if (last === 3) seconds = 2.25;
      else {
        outfit = last;
        dress();
        seconds = 0;
      }
    });
    ticks.push((_, dt) => {
      seconds = Math.max(0, seconds - dt);
      const wave = Math.sin((2.25 - seconds) * 11) * Math.min(1, seconds * 3);
      arm.rotation.z = wave * 0.61;
      friend.rotation.z = wave * 0.11;
    });
  }
  const ice = group(scene, lake.x, 0.03, lake.z);
  const surface = shape(
    ice,
    new T.CircleGeometry(1, 96),
    new T.MeshStandardMaterial({
      color: "#71bee1",
      roughness: 0.35,
      emissive: "#65d8ff",
    }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.scale.set(lake.rx, lake.rz, 1);
  for (const [x, z, w] of [
    [1.9, -0.9, 1.9],
    [2.6, -0.6, 0.68],
    [-1.4, 1.64, 1.9],
    [-2, 2, 0.6],
    [-3.15, -1.7, 1.1],
  ])
    ball(ice, x, 0.01, z, w, 0.01, 0.076, "#ccecff").rotation.y = 0.16;
  // Thin skate marks catch the light when looking down from the shore.
  const marks = group(ice);
  for (let i = 0; i < 5; i++) {
    for (const d of [-0.075, 0.075]) {
      const arc = shape(
        marks,
        new T.RingGeometry(1.9 + d, 1.91 + d, 64, 1, 0.4, 1.92),
        "#bfe6f6",
        -1.8 + i * 0.82,
        0.007,
        1.38 + 0.31 * i,
      );
      arc.rotation.x = -Math.PI / 2;
      arc.rotation.z = 0.45 * i - 0.7;
      arc.scale.y = 0.76;
      arc.scale.x = 0.87;
    }
  }
  bake(marks);
  let shimmer = 0;
  interactive(ice, "lake", () => (shimmer = 3));
  const sparkles = Array.from({ length: 48 }, (_, i) => {
    const r = Math.sqrt((i + 0.2) / 48) * 0.92;
    return halo(
      ice,
      Math.cos(i * 8) * r * lake.rx,
      0.24,
      Math.sin(i * 8) * r * lake.rz,
      1,
      0.6,
    );
  });
  ticks.push((t, dt) => {
    shimmer = Math.max(0, shimmer - dt);
    (surface.material as T.MeshStandardMaterial).emissiveIntensity =
      0.12 + (0.46 * shimmer) / 3;
    sparkles.forEach((s, i) => {
      const phase = (t * 0.84 + i * 0.19) % 1;
      s.visible = shimmer > 0 || i % 6 === 0;
      s.material.color.set("#d2f9ff");
      s.position.y = 0.26 + phase * shimmer * 0.45;
      s.scale.setScalar(
        (0.48 + shimmer * 0.4) * Math.sin(phase * Math.PI) ** 2,
      );
      s.material.opacity = 0.53 + 0.15 * shimmer;
    });
  });
  return {
    horizon(height: number) {
      const opacity = 1 - T.MathUtils.smoothstep(height, 2.3, 9);
      horizon.visible = opacity > 0;
      beyond.material.opacity = distantTrees.opacity = opacity;
    },
    update(
      t: number,
      dt: number,
      fixed: boolean,
      inCafe: boolean,
      overview = false,
    ) {
      windowView(inCafe, dt);
      flight(dt);
      cards(t, fixed, overview);
      for (const tick of ticks) tick(t, dt);
    },
  };
}

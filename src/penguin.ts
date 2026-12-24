import * as T from "three";
import { bake, ball, cyl, group, line, shape, snow, TAU } from "./model.ts";

const { smoothstep: ease, lerp } = T.MathUtils;

function opening(ice: T.Group, x: number, z: number, r: number) {
  const hole = group(ice, x, 0.029, z);
  hole.name = "Ice opening";
  cyl(hole, 0, -0.01, 0, r, r, 0.023, "#204662", 56);
  for (const [radius, thickness, tint] of [
    [r - 0.026, 0.027, "#69a8c8"],
    [r + 0.01, 0.048, "#dbf5ff"],
  ] as const) {
    const lip = shape(
      hole,
      new T.TorusGeometry(radius, thickness, 10, 56),
      tint,
    );
    lip.rotation.x = Math.PI / 2;
    lip.scale.z = 0.75;
  }
  bake(hole);
  const rings = [0, 1, 2].map(() => {
    const ring = shape(
      hole,
      new T.RingGeometry(0.971, 1, 64),
      new T.MeshBasicMaterial({
        color: "#c4f4ff",
        transparent: true,
        depthWrite: false,
      }),
      0,
      0.009,
      0,
    );
    ring.rotation.x = -Math.PI / 2;
    return ring;
  });
  function ripple(time: number) {
    rings.forEach((ring, i) => {
      const u = (time - 0.29 * i) / 1.26;
      ring.visible = u > 0 && u < 1;
      if (!ring.visible) return;
      ring.scale.setScalar(r * (0.24 + u * 1.65));
      (ring.material as T.MeshBasicMaterial).opacity = 0.88 * (1 - u);
    });
  }
  return { hole, ripple };
}

// Smooth ellipsoids for the silhouette, small clay details baked into each moving part.
function chick(root: T.Group) {
  const ink = "#263955",
    wingColor = "#324964",
    cream = "#fff5e0",
    tangerine = "#ffac52",
    cranberry = "#d44043";
  const sphere = new T.SphereGeometry(1, 28, 18);
  function oval(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    const lump = shape(p, sphere, color, x, y, z);
    lump.scale.set(w, h, d);
    return lump;
  }
  const pivot = group(root, 0, 0.44, 0);
  const coat = group(pivot);
  oval(coat, 0, -0.03, 0, 0.352, 0.4, 0.317, ink);
  oval(coat, 0, -0.063, 0.102, 0.3, 0.314, 0.245, cream);
  oval(coat, 0, -0.219, -0.261, 0.112, 0.084, 0.164, ink).rotation.x = 0.4;
  for (const s of [-1, 1]) {
    const foot = oval(
      coat,
      0.156 * s,
      -0.397,
      0.097,
      0.146,
      0.063,
      0.19,
      tangerine,
    );
    foot.rotation.y = s * 0.23;
  }
  // A rolled scarf with two stripes and a short, rounded tail.
  const wrap = shape(
    coat,
    new T.TorusGeometry(0.308, 0.063, 14, 36),
    cranberry,
    0,
    0.151,
    0.009,
  );
  wrap.rotation.x = Math.PI / 2;
  wrap.scale.y = 0.96;
  const tail = group(coat, 0.162, 0.08, 0.294);
  tail.rotation.z = 0.29;
  oval(tail, 0, -0.039, 0, 0.065, 0.145, 0.04, cranberry);
  for (const y of [-0.126, -0.087])
    oval(tail, 0, y, 0.008, 0.06, 0.011, 0.036, "#ffce80");
  ball(coat, 0.134, 0.147, 0.29, 0.085, 0.068, 0.086, "#e24b45");
  bake(coat);

  const head = group(pivot, 0, 0.367, 0.006);
  const face = group(head);
  oval(face, 0, 0, 0, 0.355, 0.317, 0.317, ink);
  for (const s of [-1, 1]) {
    oval(face, s * 0.128, -0.018, 0.18, 0.179, 0.204, 0.146, cream).rotation.z =
      -s * 0.18;
    oval(face, s * 0.206, -0.064, 0.308, 0.051, 0.028, 0.012, "#ffa993");
  }
  oval(face, 0, -0.096, 0.218, 0.212, 0.128, 0.115, cream);
  oval(face, 0, -0.089, 0.341, 0.076, 0.034, 0.078, "#ef8140");
  oval(face, 0, -0.062, 0.35, 0.091, 0.043, 0.083, tangerine);
  for (const s of [-1, 1])
    oval(face, s * 0.033, 0.302, -0.02, 0.047, 0.082, 0.04, ink).rotation.z =
      s * -0.63;
  bake(face);
  const eyes = group(head, 0, 0.025, 0.326);
  const brows = group(head);
  for (const s of [-1, 1]) {
    oval(eyes, s * 0.133, 0, 0, 0.04, 0.052, 0.024, "#152236");
    ball(eyes, s * 0.133 - 0.01, 0.017, 0.022, 0.013, 0.014, 0.006, snow);
    ball(eyes, s * 0.133 + 0.01, -0.017, 0.021, 0.006, 0.006, 0.004, "#88bbd6");
    line(
      brows,
      [
        [s * 0.062, 0.067, 0.345],
        [s * 0.132, 0.092, 0.34],
        [s * 0.181, 0.108, 0.315],
      ],
      0.014,
      ink,
    );
  }
  bake(eyes);
  bake(brows);
  const wings = [-1, 1].map((s) => {
    const joint = group(pivot, s * 0.311, 0.074, 0);
    const flipper = oval(
      joint,
      0.058 * s,
      -0.182,
      0.006,
      0.085,
      0.24,
      0.123,
      wingColor,
    );
    flipper.rotation.z = s * 0.25;
    bake(joint);
    return joint;
  });
  root.traverse((o) => (o.castShadow = false));
  return { pivot, head, eyes, brows, wings };
}

// Composite the soft shadows into the ice before lighting, below skate marks
// and reflections. The two silhouettes share a crossing but have distinct tails.
export function underIce(surface: T.MeshStandardMaterial) {
  const shoal = [new T.Vector4(), new T.Vector4()];
  surface.onBeforeCompile = (shader) => {
    shader.uniforms.shoal = { value: shoal };
    shader.vertexShader =
      "varying vec2 lakePoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n lakePoint = position.xy;",
      );
    shader.fragmentShader =
      `
      varying vec2 lakePoint;
      uniform vec4 shoal[2];
      float shadowAt(vec2 p, vec4 fish) {
        vec2 q = (p - fish.xy) * vec2(6., 3.8);
        q.x *= fish.z;
        float body = length(q / vec2(.54, .19));
        float tail = clamp((-q.x - .32) / .4, 0., 1.);
        q.y -= fish.w * tail * tail;
        float fin = max(abs(q.x + .55) / .22, abs(q.y) / (.05 + .14 * tail));
        return 1. - smoothstep(.52, 1.32, min(body, fin));
      }
    ` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      float shade = max(shadowAt(lakePoint, shoal[0]), shadowAt(lakePoint, shoal[1]));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.021,.09,.21),
        .46 * shade * (1. - smoothstep(.62, .95, length(lakePoint))));
    `,
      );
  };
  let age = -5,
    direction = 1,
    pair = false,
    lane = -0.23;
  return (time: number, dt: number) => {
    age += dt;
    if (age > 10) {
      age = -10 - Math.random() * 17;
      direction = Math.random() > 0.5 ? 1 : -1;
      pair = Math.random() < 0.4;
      lane = Math.random() * 0.62 - 0.31;
    }
    shoal.forEach((fish, i) => {
      const t = (age - i * 1.36) / 8.5;
      fish.set(
        i && !pair ? 2 : direction * (t * 2.24 - 1.12),
        lane + i * 0.21 + 0.082 * Math.sin(5 * t + i),
        direction * (1 + i * 0.28),
        0.147 * Math.sin(time * 5.7 + i),
      );
    });
  };
}

export function lakeVisitor(
  ice: T.Group,
  call: (cue: "penguin" | "surface" | "dive") => void,
) {
  const near = opening(ice, 0.39, 0.55, 0.525);
  const far = opening(ice, 1.03, -2.36, 0.608);
  const drops = Array.from({ length: 10 }, (_, i) =>
    ball(far.hole, 0, 0, 0, 0.041, 0.067, 0.041, i % 2 ? snow : "#97e0ff"),
  );
  const bird = group(ice);
  const { pivot, head, eyes, brows, wings } = chick(bird);
  const route = new T.CubicBezierCurve3(
    new T.Vector3(-0.51, 0, -0.18),
    new T.Vector3(-1.33, 0, -1.42),
    new T.Vector3(-0.41, 0, -2.12),
    new T.Vector3(far.hole.position.x, 0, far.hole.position.z),
  );
  const tangent = new T.Vector3();
  const shade = shape(
    ice,
    new T.CircleGeometry(0.365, 32),
    new T.MeshBasicMaterial({
      color: "#275785",
      transparent: true,
      depthWrite: false,
      opacity: 0.2,
    }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.castShadow = false;

  // Reaction timers are independent of progress so taps mid-slide never rewind it.
  let age = -3,
    taps = 0,
    reaction = 0,
    progress = 0,
    dive = 0;
  bird.visible = false;
  bird.userData.hitHeight = 0.54;
  bird.userData.hitRadius = 30;
  bird.userData.action = {
    kind: "penguin",
    activate() {
      if (!bird.visible || dive > 0 || taps >= 2) return;
      taps++;
      reaction = taps === 1 ? 1.25 : 0.6;
      if (taps === 1) call("penguin");
    },
  };
  return (time: number, dt: number) => {
    if (age < 0.25 && age + dt >= 0.25) call("surface");
    if (progress >= 1 && dive < 0.3 && dive + dt >= 0.3) call("dive");
    age += dt;
    reaction = Math.max(0, reaction - dt);
    if (progress >= 1) dive += dt;
    else if (age > 1.84 && reaction === 0 && (age >= 13 || taps === 2)) {
      progress = Math.min(1, progress + dt / (taps === 2 ? 1.7 : 4.25));
    }
    if (dive > 2.34) {
      age = -6 - Math.random() * 8;
      taps = reaction = progress = dive = 0;
    }
    near.ripple(age);
    far.ripple(dive - 0.3);
    drops.forEach((drop, i) => {
      const u = (dive - 0.28 - 0.035 * (i % 3)) / 0.72;
      drop.visible = u > 0 && u < 1;
      if (!drop.visible) return;
      const a = (i * TAU) / drops.length,
        radius = 0.23 + 0.55 * u;
      drop.position.set(
        radius * Math.sin(a),
        u * (1 - u) * (1.41 + (i % 3)),
        radius * Math.cos(a),
      );
    });
    bird.visible = age > 0.25 && dive < 0.75;
    shade.visible = bird.visible && age > 1.48 && progress < 0.85;
    if (!bird.visible) return;
    const hop = ease(age, 1, 1.81);
    const glide = ease(progress, 0, 0.2);
    const turn = ease(progress, 0, 0.12);
    const jumping = Math.sin(hop * Math.PI);
    const flap = taps === 1 ? ease(reaction, 0, 0.4) : 0;
    const plunge = ease(dive, 0, 0.68);
    const u = progress * progress * (2 - progress);
    // Let the beak lead into the far hole and the feet follow it through.
    const landing = ease(progress, 0.72, 1) * (1 - ease(dive, 0, 0.5));
    route.getPoint(u - 0.052 * landing, bird.position);
    route.getTangent(u, tangent);
    bird.position.x = lerp(near.hole.position.x, bird.position.x, hop);
    bird.position.z = lerp(near.hole.position.z, bird.position.z, hop);
    bird.position.y =
      0.017 -
      1.24 * (1 - ease(age, 0.25, 0.94)) +
      0.47 * jumping -
      1.55 * plunge;
    shade.position.set(bird.position.x, 0.016, bird.position.z);
    shade.scale.set(1 + 0.48 * glide, 0.78, 1);
    const bearing = Math.atan2(-tangent.x, -tangent.z) - Math.PI;
    bird.rotation.y = lerp(0.09 + 0.13 * Math.sin(time * 2), bearing, turn);
    pivot.rotation.x =
      0.055 * Math.sin(time * 3) * (1 - glide) + glide * 1.12 + plunge * 1.52;
    pivot.rotation.z = 0.105 * jumping - 0.12 * Math.sin(progress * Math.PI);
    pivot.position.y =
      0.44 + 0.013 * Math.sin(time * 3.4) - 0.068 * glide + 0.04 * flap;
    head.rotation.z = 0.092 * Math.sin(time * 2.1) * (1 - glide);
    head.rotation.x = -0.54 * glide + 0.35 * plunge - 0.13 * flap;
    const blink = ease(Math.abs((age % 3.9) - 2.35), 0, 0.096);
    eyes.scale.y = (0.12 + 0.88 * blink) * (1 + 0.29 * flap);
    brows.visible = taps === 2;
    wings.forEach((wing, i) => {
      wing.rotation.z =
        (i ? 1 : -1) *
        (0.075 +
          0.055 * Math.sin(time * 3) +
          0.71 * jumping +
          0.6 * glide +
          flap * (0.97 + 0.62 * Math.sin(time * 24)));
    });
  };
}

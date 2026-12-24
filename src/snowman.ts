import * as T from "three";
import { snowmanModel } from "./model.ts";

function grumble(friend: T.Group) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const pen = c.getContext("2d")!;
  pen.fillStyle = "#fff6de";
  pen.beginPath();
  pen.ellipse(128, 53, 125, 51, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fill(new Path2D("M80 87L64 126L130 87Z"));
  pen.fillStyle = "#962740";
  pen.font = "bold 56px sans-serif";
  pen.textAlign = "center";
  pen.fillText("!@#$%", 128, 71);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const bubble = new T.Sprite(
    new T.SpriteMaterial({ map, depthWrite: false, toneMapped: false }),
  );
  bubble.visible = false;
  bubble.position.set(0.21, 2.39, 0);
  bubble.scale.set(1.75, 0.875, 1);
  bubble.onBeforeRender = (_, __, camera) => {
    const distance = camera.position.distanceTo(friend.position);
    const size = T.MathUtils.clamp(distance * 0.055, 1.75, 5);
    bubble.scale.set(size, size / 2, 1);
    bubble.position.y = 2 + size * 0.3;
  };
  friend.add(bubble);
  return bubble;
}

export function snowFriend(friend: T.Group) {
  const { arm, outfits, head, base, torso, smile, brows } =
    snowmanModel(friend);
  const bubble = grumble(friend);
  const ease = T.MathUtils.smoothstep;
  let outfit = 0,
    last = -1,
    wave = 0,
    clicks: number[] = [],
    collapse = Infinity;
  function dress() {
    outfits.forEach(
      ({ clothes, cap }, i) => (clothes.visible = cap.visible = i === outfit),
    );
  }
  dress();
  friend.userData.action = {
    kind: "snowman",
    activate() {
      if (collapse !== Infinity) return;
      const now = performance.now();
      clicks = clicks.filter((t) => now - t < 1550);
      if (clicks.length && now - clicks.at(-1)! > 480) clicks = [];
      clicks.push(now);
      if (clicks.length >= 3) {
        wave = 0;
        if (clicks.length >= 5) collapse = 0;
        return;
      }
      const choices = [0, 1, 2, 3].filter((n) => n !== last && n !== outfit);
      last = choices[Math.floor(Math.random() * choices.length)];
      wave = last === 3 ? 2.25 : 0;
      if (!wave) {
        outfit = last;
        dress();
      }
    },
  };
  return (_: number, dt: number) => {
    wave = Math.max(0, wave - dt);
    const swing = Math.sin((2.25 - wave) * 11) * Math.min(1, wave * 3);
    arm.rotation.z = swing * 0.61;
    friend.rotation.z = swing * 0.11;
    if (
      collapse === Infinity &&
      clicks.length &&
      performance.now() - clicks.at(-1)! > 1100
    )
      clicks = [];
    const angry = clicks.length >= 3;
    brows.visible = angry;
    smile.rotation.z = angry ? Math.PI : 0;
    smile.position.y = angry ? -0.043 : -0.074;
    bubble.visible = angry && (collapse === Infinity || collapse < 0.3);
    if (collapse === Infinity) return;
    collapse += dt;
    const t = collapse;
    // Each part lands separately, then springs back into its original pose.
    const restore = 1 - ease(t, 2.8, 3.52);
    const roll = ease(t, 0.15, 1.08) * restore;
    const slump = ease(t, 0.35, 0.95) * restore;
    const fall = ease(t, 0.84, 1.41) * restore;
    head.position.set(
      1.12 * roll,
      1.28 -
        1.005 * ease(t, 0.16, 0.75) * restore +
        0.085 * Math.sin(Math.PI * ease(t, 0.75, 1)),
      0.025 * roll,
    );
    head.rotation.z = -3.77 * roll;
    base.scale.set(1 + 0.3 * slump, 1 - 0.53 * slump, 1 + 0.23 * slump);
    torso.position.set(-0.79 * slump, -0.36 * slump, 0.04 * slump);
    torso.rotation.z = 0.58 * slump;
    torso.scale.y = 1 - 0.16 * slump;
    const cap = outfits[outfit].cap;
    cap.position.set(-1.26 * fall, 1.5 - 1.34 * fall, 0.41 * fall);
    cap.rotation.z = 0.47 * fall;
    if (t >= 3.52) {
      collapse = Infinity;
      clicks = [];
    }
  };
}

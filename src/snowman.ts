import * as T from "three";
import { snowmanModel } from "./model.ts";

function grumble(friend: T.Group) {
  const c = document.createElement("canvas");
  c.width = 416;
  c.height = 224;
  const pen = c.getContext("2d")!;
  pen.lineJoin = "round";
  const burst = new Path2D(
    "M40 82L21 38L87 41L101 12L148 31L203 8L234 28L307 10L315 34L391 30L374 76L409 105L370 131L382 172L312 162L284 188L234 169L175 191L151 169L50 214L80 165L12 154L31 112L6 92Z",
  );
  pen.fillStyle = "#fff5d9";
  pen.fill(burst);
  pen.lineWidth = 9;
  pen.strokeStyle = "#522d42";
  pen.stroke(burst);
  pen.fillStyle = "#a72b40";
  pen.font = "900 86px sans-serif";
  pen.textAlign = "center";
  pen.translate(204, 126);
  pen.rotate(-0.06);
  pen.fillText("!@#$%", 0, 0, 302);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const bubble = new T.Sprite(
    new T.SpriteMaterial({ map, depthWrite: false, toneMapped: false }),
  );
  bubble.visible = false;
  bubble.center.set(0.06, 0.02);
  bubble.position.set(0, 1.72, 0);
  bubble.scale.set(1.75, 0.875, 1);
  bubble.onBeforeRender = (_, __, camera) => {
    const distance = camera.position.distanceTo(friend.position);
    const size = T.MathUtils.clamp(distance * 0.072, 1.85, 7);
    bubble.scale.set(size, size / 2, 1);
  };
  friend.add(bubble);
  return bubble;
}

export function snowFriend(
  friend: T.Group,
  play: (impact: "headImpact" | "bodyImpact") => void,
  onLanded?: () => void,
) {
  const { arm, outfits, head, base, torso, smile, brows } =
    snowmanModel(friend);
  const bubble = grumble(friend);
  const ease = T.MathUtils.smoothstep;
  let outfit = 0,
    bounce = 1,
    turns = 0,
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
        if (clicks.length >= 5) {
          collapse = 0;
          friend.userData.inactive = true;
          bubble.visible = false;
        }
        return;
      }
      // Include a wave between changes, and let every outfit get a turn.
      wave = ++turns % 3 === 0 ? 2.25 : 0;
      if (!wave) {
        outfit = (outfit + 1) % outfits.length;
        bounce = 0;
        dress();
      }
    },
  };
  return (_: number, dt: number) => {
    if (collapse !== Infinity && collapse >= 1.41) return;
    bounce = Math.min(1, bounce + dt / 0.36);
    friend.position.y = 0.115 * Math.sin(Math.PI * bounce);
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
    bubble.visible = angry && collapse === Infinity;
    if (collapse === Infinity) return;
    const before = collapse;
    collapse += dt;
    const t = collapse;
    if (before < 0.75 && t >= 0.75) play("headImpact");
    if (before < 0.95 && t >= 0.95) play("bodyImpact");
    // The final pose lives on this instance until a fresh visit.
    const roll = ease(t, 0.15, 1.08);
    const slump = ease(t, 0.35, 0.95);
    const fall = ease(t, 0.84, 1.41);
    head.position.set(
      1.12 * roll,
      1.28 -
        1.005 * ease(t, 0.16, 0.75) +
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
    if (fall === 1) onLanded?.();
  };
}

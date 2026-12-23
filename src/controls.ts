import * as T from "three";
import { CameraRig, type Viewpoint } from "./camera.ts";
import type { Interaction, Item } from "./village.ts";

export function controls(
  canvas: HTMLCanvasElement,
  rig: CameraRig,
  scene: T.Scene,
  play: (item: Item) => void,
  visit: (view: Viewpoint) => void,
  read: (index: number) => void,
) {
  const ray = new T.Raycaster();
  const obstacles: T.Mesh[] = [];
  const targets: T.Object3D[] = [];
  scene.traverse((o) => {
    if (o instanceof T.Mesh && !o.material.transparent) obstacles.push(o);
    if (o.userData.hitRadius) targets.push(o);
  });
  const markers = [
    { button: document.getElementById("tree")!, at: new T.Vector3(0, 0, -1) },
    { button: document.getElementById("lake")!, at: new T.Vector3(0, 0.3, 14) },
  ];
  const screen = new T.Vector3();
  function update() {
    if (rig.mode !== "village") return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    // Keep the tree lens on the near edge of the plaza as the village turns.
    // Its touch area must leave room for the card on the facing branch.
    const [tree, lake] = markers;
    screen.copy(lake.at).project(rig.camera);
    const edgeX = (x: number) => T.MathUtils.clamp(x, 27, w - 27);
    const edgeY = (y: number) =>
      T.MathUtils.clamp(y, 70, h - (h < 500 ? 65 : 112));
    const lakeX = edgeX(((screen.x + 1) * w) / 2),
      lakeY = edgeY(((1 - screen.y) * h) / 2);
    screen.copy(tree.at).project(rig.camera);
    const center = ((screen.x + 1) * w) / 2;
    const offset = Math.max(
      51,
      (4.85 * h) / (0.91 * rig.camera.position.distanceTo(tree.at)),
    );
    let x = edgeX(center - offset);
    const y = edgeY(((1 - screen.y) * h) / 2 + offset * 0.48);
    if (Math.hypot(x - lakeX, y - lakeY) < 60 || center - x < 40)
      x = edgeX(center + offset);
    if (Math.hypot(x - lakeX, y - lakeY) < 56)
      x = lakeX + (lakeX > w / 2 ? -56 : 56);
    tree.button.style.transform =
      "translate(" +
      Math.round(x) +
      "px," +
      Math.round(y) +
      "px) translate(-50%,-50%)";
    lake.button.style.transform =
      "translate(" +
      Math.round(lakeX) +
      "px," +
      Math.round(lakeY) +
      "px) translate(-50%,-50%)";
  }
  function visible(o: T.Object3D | null) {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  }
  const ndc = new T.Vector2();
  function cast(x: number, y: number) {
    ray.setFromCamera(ndc.set(x, y), rig.camera);
    const hit = ray
      .intersectObjects(obstacles, false)
      .find((h) => visible(h.object));
    for (let o: T.Object3D | null = hit?.object ?? null; o; o = o.parent)
      if (o.userData.action) return o;
  }
  function pick(e: PointerEvent) {
    if (rig.changing || rig.locked) return;
    const rect = canvas.getBoundingClientRect();
    const x = (2 * (e.clientX - rect.left)) / rect.width - 1,
      y = 1 - (2 * (e.clientY - rect.top)) / rect.height;
    const hit = cast(x, y);
    if (rig.fixed && hit?.userData.action.kind !== "card") return;
    if (
      rig.mode === "globe" &&
      (hit?.userData.action.kind === "cafe" ||
        hit?.userData.action.kind === "card")
    )
      return;
    if (rig.mode === "globe" || hit?.userData.hitRadius) return hit;
    // Enlarge tiny silhouettes without picking through the tree or a wall.
    let nearest: T.Object3D | undefined;
    let best = Infinity;
    for (const target of targets) {
      if (!visible(target)) continue;
      target
        .localToWorld(screen.set(0, target.userData.hitHeight ?? 0, 0))
        .project(rig.camera);
      if (screen.z < 0 || screen.z > 1) continue;
      const d = Math.hypot(
        ((screen.x - x) * rect.width) / 2,
        ((screen.y - y) * rect.height) / 2,
      );
      if (
        d < best &&
        d < target.userData.hitRadius * (e.pointerType === "touch" ? 1 : 0.6) &&
        cast(screen.x, screen.y) === target
      ) {
        nearest = target;
        best = d;
      }
    }
    return nearest ?? hit;
  }
  const pointers = new Map<number, T.Vector2>();
  const down = new T.Vector2();
  let dragged = false,
    pan = false;
  let subject: T.Object3D | undefined;
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (rig.changing || rig.locked) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
    if (pointers.size > 1) {
      dragged = true;
      return;
    }
    down.set(e.clientX, e.clientY);
    pan = e.shiftKey || e.button === 2;
    dragged = pan || e.button !== 0;
    subject = pick(e);
  };
  canvas.onpointermove = (e) => {
    if (!pointers.size) {
      canvas.style.cursor = pick(e)
        ? "pointer"
        : rig.fixed
          ? "default"
          : "grab";
      return;
    }
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const touch = e.pointerType === "touch";
    if (
      !dragged &&
      Math.hypot(e.clientX - down.x, e.clientY - down.y) < (touch ? 7 : 4)
    )
      return;
    dragged = true;
    const dx = e.clientX - last.x,
      dy = e.clientY - last.y;
    const other = [...pointers.values()].find((p) => p !== last);
    if (other) {
      const before = Math.max(1, last.distanceTo(other));
      const after = Math.max(
        1,
        Math.hypot(e.clientX - other.x, e.clientY - other.y),
      );
      rig.scale(Math.log(before / after));
      rig.pan(dx / 2, dy / 2, canvas.clientHeight);
    } else if (pan) rig.pan(dx, dy, canvas.clientHeight);
    else if (subject?.userData.action.kind === "snowman")
      subject.rotation.y += dx * 0.016;
    else rig.rotate(dx, dy, touch);
    last.set(e.clientX, e.clientY);
  };
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    pointers.delete(e.pointerId);
  };
  canvas.onpointerup = (e) => {
    if (
      !pointers.delete(e.pointerId) ||
      dragged ||
      !subject ||
      rig.changing ||
      rig.locked
    )
      return;
    if (
      Math.hypot(e.clientX - down.x, e.clientY - down.y) >=
      (e.pointerType === "touch" ? 7 : 4)
    )
      return;
    const action: Interaction = subject.userData.action;
    if (action.kind === "card") {
      if (rig.mode === "village") visit(action.index);
      else if (rig.inside) read(action.index);
    } else if (action.kind === "cafe") {
      if (rig.mode === "village") visit("cafe");
    } else {
      action.activate();
      play(action.kind);
    }
  };
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      dragged = true;
      rig.scale(
        T.MathUtils.clamp(
          e.deltaY * (e.deltaMode ? 0.045 : 0.0012),
          -0.35,
          0.35,
        ),
      );
    },
    { passive: false },
  );
  canvas.onkeydown = (e) => {
    switch (e.key) {
      case "ArrowLeft":
        rig.rotate(rig.inside ? 45 : -30, 0);
        break;
      case "ArrowRight":
        rig.rotate(rig.inside ? -45 : 30, 0);
        break;
      case "ArrowUp":
        rig.rotate(0, rig.inside ? 45 : -25);
        break;
      case "ArrowDown":
        rig.rotate(0, rig.inside ? -45 : 25);
        break;
      case "=":
      case "+":
        rig.scale(-0.12);
        break;
      case "-":
        rig.scale(0.12);
        break;
      default:
        return;
    }
    e.preventDefault();
  };
  return update;
}

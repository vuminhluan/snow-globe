import * as T from "three";
import { CameraRig } from "./camera";
import { neighbors, stops } from "./layout";
import type { Interaction, Item } from "./village";

function marker() {
  const disk = new T.Mesh(
    new T.CircleGeometry(0.41, 36),
    new T.MeshBasicMaterial({
      color: "#32445d",
      transparent: true,
      depthWrite: false,
    }),
  );
  const rim = new T.Mesh(
    new T.RingGeometry(0.26, 0.32, 40),
    new T.MeshBasicMaterial({
      color: "#ffefbe",
      transparent: true,
      depthWrite: false,
    }),
  );
  rim.position.z = 0.01;
  rim.renderOrder = 2;
  disk.add(rim);
  return {
    disk,
    highlight(hover: boolean) {
      disk.material.opacity = hover ? 0.6 : 0.28;
      rim.material.opacity = hover ? 1 : 0.78;
    },
  };
}

export function controls(
  canvas: HTMLCanvasElement,
  rig: CameraRig,
  scene: T.Scene,
  play: (item: Item) => void,
) {
  const ray = new T.Raycaster();
  const markers = Array.from(
    { length: Math.max(...Object.keys(stops).map((s) => neighbors(s).length)) },
    marker,
  );
  const obstacles: T.Mesh[] = [];
  scene.traverse((o) => {
    if (o instanceof T.Mesh && !o.material.transparent) obstacles.push(o);
  });
  const targets = new T.Group();
  scene.add(targets);
  let previous = "";
  let hover: T.Object3D | undefined;
  function update() {
    const ids = rig.destinations;
    if (previous === ids.join()) return;
    previous = ids.join();
    targets.clear();
    ids.forEach((id, i) => {
      const m = markers[i],
        [x, z] = stops[id];
      m.disk.position.set(x, 0.31, z);
      m.disk.lookAt(rig.camera.position);
      m.disk.rotateX(-0.74);
      m.disk.userData.destination = id;
      m.highlight(false);
      targets.add(m.disk);
    });
  }
  function pick(e: PointerEvent) {
    if (rig.changing || rig.walking) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) * 2) / rect.width - 1,
        1 - ((e.clientY - rect.top) * 2) / rect.height,
      ),
      rig.camera,
    );
    const hit = ray
      .intersectObjects([...targets.children, ...obstacles], false)
      .find((h) => {
        for (let o: T.Object3D | null = h.object; o; o = o.parent)
          if (!o.visible) return false;
        return true;
      });
    if (!hit) return;
    for (let o: T.Object3D | null = hit.object; o; o = o.parent) {
      if (o.userData.destination || o.userData.action) return o;
    }
  }
  const down = new T.Vector2(),
    last = new T.Vector2();
  let pointer: number | undefined;
  let dragged = false,
    pan = false;
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (pointer !== undefined) {
      dragged = true;
      return;
    }
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    down.set(e.clientX, e.clientY);
    last.copy(down);
    pan = e.shiftKey || e.button === 2;
    dragged = pan || e.button !== 0 || rig.changing || rig.walking;
  };
  canvas.onpointermove = (e) => {
    if (pointer === undefined) {
      const hit = pick(e);
      canvas.style.cursor = hit ? "pointer" : "grab";
      if (hover !== hit) {
        hover = hit;
        for (const m of markers) m.highlight(m.disk === hit);
      }
      return;
    }
    if (e.pointerId !== pointer) return;
    if (!dragged && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 4)
      return;
    dragged = true;
    const dx = e.clientX - last.x,
      dy = e.clientY - last.y;
    last.set(e.clientX, e.clientY);
    if (pan) rig.pan(dx, dy, canvas.clientHeight);
    else rig.rotate(dx, dy);
  };
  canvas.onlostpointercapture = (e) => {
    if (pointer === e.pointerId) pointer = undefined;
  };
  canvas.onpointerup = (e) => {
    if (e.pointerId !== pointer) return;
    pointer = undefined;
    if (dragged || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4)
      return;
    const hit = pick(e);
    if (!hit) return;
    if (hit.userData.destination) rig.walk(hit.userData.destination);
    else {
      const action: Interaction = hit.userData.action;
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
        Math.max(
          -0.35,
          Math.min(0.35, e.deltaY * (e.deltaMode ? 0.045 : 0.0012)),
        ),
      );
    },
    { passive: false },
  );
  canvas.onkeydown = (e) => {
    switch (e.key) {
      case "ArrowLeft":
        rig.rotate(-30, 0);
        break;
      case "ArrowRight":
        rig.rotate(30, 0);
        break;
      case "ArrowUp":
        rig.rotate(0, -25);
        break;
      case "ArrowDown":
        rig.rotate(0, 25);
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
